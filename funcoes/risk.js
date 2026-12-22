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
const K = ["dias_perfil", "estado", "referencia", "dias_nivel", "desvio_mensal", "dias_blocos", "calendario", "confianca", "backtest", "janela_padrao", "premissas_janelas", "ref_fora", "estresse", "desempenho", "sensibilidade", "piso_hist", "ponta_janelas", "revisoes", "premissas_hist", "ponta_dias", "premissas_mensal", "media12", "ponta_mensal", "ponta_horas", "ponta_quantis", "ref_fora_tipo", "contribuicao", "trajetoria"];
const SUBS = [["SE", "SE"], ["S", "S"], ["NE", "NE"], ["N", "N"]];   // botões no padrão SE, S, NE, N; nos títulos, SUBN
const SUBN = { SE: "SE", S: "S", NE: "NE", N: "N" };   // padrão SE, S, NE, N (também nos títulos)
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
/* ---------------- Hoje e mês (index.html do app, "PLD horário: acompanhamento"): nível do dia com as revisões do DECOMP,
 * o PLD horário alinhado embaixo, o desvio por bloco (histórico mensal e o mês por dia) e, recolhido, por tipo de dia ---- */
const UI_HJ = { per: "mes", hist: "todo", mesDias: null, rotMes: "u30", rotCl: "SIN" };
function diasPeriodo(sub, per) {
  const T = dias(sub), u = T[T.length - 1].data;
  if (per === "todo") return T;
  if (per === "rev") { const s = inicioSemana(u); return T.filter(r => inicioSemana(r.data) === s); }
  if (per === "mes") return T.filter(r => r.data.startsWith(u.slice(0, 7)));
  if (per === "ano") return T.filter(r => r.data.startsWith(u.slice(0, 4)));
  const t = new Date(u + "T12:00:00Z"); t.setUTCMonth(t.getUTCMonth() - 3); const c = t.toISOString().slice(0, 10); return T.filter(r => r.data > c);
}
// revisões do DECOMP no período: semana operativa (sábado a sexta), com o DECOMP e o DESSEM médios dos dias mostrados
function gruposRev(L) {
  const G = [], u = L.length ? L[L.length - 1].data : "";
  L.forEach((r, i) => { const ini = inicioSemana(r.data); let g = G[G.length - 1]; if (!g || g.ini !== ini) { g = { ini, i0: i, i1: i, dias: [] }; G.push(g); } g.i1 = i; g.dias.push(r); });
  G.forEach(g => { const rv = rvDe(g.ini); g.rv = rv ? rv.rv : null; g.pmo = rv ? rv.pmo : null; g.fim = somaDias(g.ini, 6); g.emCurso = g.fim > u;
    g.decomp = g.dias.reduce((a, r) => a + r.dec, 0) / g.dias.length; g.dessem = g.dias.reduce((a, r) => a + r.med, 0) / g.dias.length; g.nome = g.rv == null ? "RV ?" : `RV${g.rv}`; });
  return G;
}
const descrRev = g => `${g.nome} · ${ddmm(g.ini)}–${ddmm(g.fim)}${g.emCurso ? ` · em curso (${g.dias.length} ${g.dias.length === 1 ? "dia" : "dias"})` : ""}`;
// desenho das revisões: faixas alternadas, linha de início e, conforme o período, o rótulo completo, curto ou nenhum
const desenhoRev = (G, modo, comRotulo) => ({ svg, S, x, bw, m, w, h, N }) => {
  if (modo === "nenhum") return;
  const niveis = [-1e9, -1e9];
  G.forEach((g, k) => { const xa = Math.max(m.l, x(g.i0) - bw / 2), xb = Math.min(w - m.r, x(g.i1) + bw / 2);
    if (k % 2 === 0) S(svg, "rect", { x: xa, y: m.t, width: xb - xa, height: h - m.t - m.b, class: "g-rev" });
    S(svg, "line", { x1: xa, x2: xa, y1: comRotulo ? 4 : m.t, y2: h - m.b + 6, class: "g-rev-l" });
    if (!comRotulo) return;
    const l1 = modo === "completo" ? descrRev(g) : g.nome + ((k === 0 || G[k - 1].pmo !== g.pmo) && g.pmo ? " " + Q.u.MESC[+g.pmo.slice(5, 7) - 1] : "");
    const l2 = modo === "completo" ? `DECOMP ${n(g.decomp, 0)} · DESSEM ${n(g.dessem, 0)}` : `${n(g.decomp, 0)}·${n(g.dessem, 0)}`;
    const larg = Math.max(l1.length, l2.length) * (modo === "completo" ? 6 : 5.6);
    let xt = xa + 3, anc = null; if (xt + larg > w - m.r) { xt = w - m.r; anc = "end"; }
    const ini = anc ? xt - larg : xt, nv = ini > niveis[0] + 6 ? 0 : 1; niveis[nv] = anc ? xt : xt + larg;
    S(svg, "text", { x: xt, y: 12 + nv * 23, "text-anchor": anc, class: "g-rev-t" }, l1); S(svg, "text", { x: xt, y: 22 + nv * 23, "text-anchor": anc, class: "g-rev-s" }, l2); });
  if (N <= 45) for (let i = 1; i < N; i++) S(svg, "line", { x1: x(i) - bw / 2, x2: x(i) - bw / 2, y1: m.t, y2: h - m.b, class: "g-dia" });
};
// barras empilhadas por bloco com o desvio total; mês (ou dia) em curso claro e contornado
const seriesBlocos = rows => [{ nome: "Vale 8h–15h", cor: "var(--vale)", tipo: "pilha", v: rows.map(r => r.vale) }, { nome: "Ponta 18h–21h", cor: "var(--ponta)", tipo: "pilha", v: rows.map(r => r.ponta) },
  { nome: "Demais horas", cor: "var(--demais)", tipo: "pilha", v: rows.map(r => r.demais) }, { nome: "Desvio total", cor: "var(--ink)", v: rows.map(r => r.delta), opac: 0, pontos: true }];
const parcialBlocos = rows => ({ svg, S, x, y, bw }) => rows.forEach((r, i) => { if (!r.parcial) return; let p = 0, q = 0; ["vale", "ponta", "demais"].forEach(k => { const v = r[k] || 0; if (v >= 0) p += v; else q += v; });
  S(svg, "rect", { x: x(i) - bw * 0.36, y: y(Math.max(p, 0)), width: bw * 0.72, height: Math.max(1, y(Math.min(q, 0)) - y(Math.max(p, 0))), class: "g-parcial", rx: 2 }); });

function abaHoje(el) {
  const wid = "risk:nivel", gp = "azul", widB = "risk:blocos";
  const desenhar = () => {
    const sel = Q.selecao(wid, { sub: "SE" }, gp), sub = SUBN[sel.sub] ? sel.sub : "SE";
    const u = ultimo(sub), ms = meses(sub), m = ms[ms.length - 1], L = diasPeriodo(sub, UI_HJ.per), G = gruposRev(L), rvU = rvDe(inicioSemana(u.data));
    const modo = UI_HJ.per === "mes" || UI_HJ.per === "rev" ? "completo" : UI_HJ.per === "3m" ? "compacto" : "nenhum", longo = L.length > 400;
    const PERS = [["rev", `Revisão atual${rvU ? ` (RV${rvU.rv})` : ""}`], ["mes", `Mês corrente (${rot(u.data.slice(0, 7))})`], ["3m", "Últimos 3 meses"], ["ano", `No ano (${u.data.slice(0, 4)})`], ["todo", "Todo o histórico"]];
    const rotXN = (d, i) => longo ? (d.slice(5, 10) === "01-01" || i === 0 ? d.slice(0, 4) : "") : modo === "nenhum" ? (i % Math.max(1, Math.ceil(L.length / 12)) === 0 ? ddmm(d) + "/" + d.slice(2, 4) : "") : modo === "compacto" ? (d.endsWith("-01") || i === 0 ? rot(d.slice(0, 7)) : "") : d.slice(8, 10);
        const horas = new Map(Object.values(D.dias_perfil[sub] || {}).flat().map(x => [x.data, x.pld])), curto = modo !== "nenhum";
    el.innerHTML = `<div class="cartao" id="hj-rot"></div>
      ${recolhidoR("hj-nivel", "PLD médio do dia no histórico · DESSEM, DECOMP e revisões", `<div id="hj-nivel"></div>`, "o gráfico de nível, de uma revisão a todo o histórico")}
      <div class="cartao" id="hj-desvio"></div>
      <p class="cartao-nota">Análise estatística, não é PLD oficial. O PLD horário é publicado pela CCEE com os decks do DESSEM. Fontes: decks do DESSEM e do DECOMP da CCEE, PLD horário publicado pela CCEE e limites do PLD de cada ano; dados até ${dataBr(D.estado.ultimo_deck)}${D.estado.calculados ? ` (${ddmm(D.estado.calculados[0])} a ${ddmm(D.estado.calculados[1])} calculados do deck pela regra da CCEE)` : ""}.</p>`;
    const nv = el.querySelector("#hj-nivel"), nvAberto = nv.closest("details").open;
    nv.innerHTML = `<div class="cartao-cab"><h2>${Q.botaoGrupo(wid, gp)}PLD médio do dia: DESSEM e DECOMP · ${SUBN[sub]}</h2><div class="ctl">${Q.seletor(wid, "sub", SUBS, sub, "Submercado")}</div></div>
        <div class="pf-ctl"><span class="seg mini" role="group" aria-label="Período">${PERS.map(([k, t]) => `<button type="button" data-hper="${k}" aria-pressed="${k === UI_HJ.per}">${t}</button>`).join("")}</span><span class="fraco">${L.length} ${L.length === 1 ? "dia" : "dias"} · ${dataBr(L[0].data)} a ${dataBr(L[L.length - 1].data)}</span></div>
        <div id="g-nivel"></div><h3 class="pf-h3">PLD horário do DESSEM, alinhado aos dias de cima</h3><div id="g-hora"></div>
        <p class="cartao-nota">R$/MWh. Em cima, a média das 24 horas de cada dia e o DECOMP (PLD semanal da revisão vigente, com limites); embaixo, ${curto ? "o PLD hora a hora no mesmo eixo de dias" : "a faixa do mínimo ao máximo horário de cada dia e a média"}. ${modo === "completo" ? "Rótulo de cada revisão: datas de sábado a sexta, DECOMP (PLD semanal da revisão) e DESSEM médio dos dias mostrados. Faixas alternadas = uma revisão." : modo === "compacto" ? "Rótulo de cada revisão: RV (e o mês do PMO quando muda) e DECOMP · DESSEM médios dos dias mostrados; datas na dica. Faixas alternadas = uma revisão." : "Revisão de cada dia na dica."}${D.estado.calculados ? ` Dias de ${ddmm(D.estado.calculados[0])} a ${ddmm(D.estado.calculados[1])} calculados do deck (publicação oficial pendente).` : ""} Clique num dia para o detalhe.</p>`;
    const clique = x => { const it = itemDia(sub, x); if (!it) return; Q.item(it); Q.abrirPainel(it.id); };
    desenharRotina();
    nv.closest("details").addEventListener("toggle", e => { if (e.target.open && !nv.dataset.ok) desenhar(); });
    if (!nvAberto) { el.querySelectorAll("[data-hper]").forEach(b => b.onclick = () => { UI_HJ.per = b.dataset.hper; desenhar(); }); ligarRec(el); desenharDesvio(); return; }
    nv.dataset.ok = "1";
    const gRev = G.map(g => ({ g, set: new Set(g.dias.map(r => r.data)) })), revDe = d0 => (gRev.find(z => z.set.has(d0)) || {}).g;
    Q.grafico(el.querySelector("#g-nivel"), { xs: L.map(r => r.data), rotX: rotXN, rotDica: d0 => { const r = L.find(z => z.data === d0), g = revDe(d0); return `${dataBr(d0)} ${diaSem(d0)}${r && r.tipo ? " · " + r.tipo : ""}${g ? ` · ${descrRev(g)}` : ""}`; },
      h: modo === "nenhum" ? 270 : 320, mt: modo === "nenhum" ? 10 : 56, eixo: "risk-dias", titulo: "PLD médio do dia", clique, larguraRot: 22, y0: 0, antes: desenhoRev(G, modo, true),
      series: [{ nome: "DESSEM", cor: "var(--s1)", v: L.map(r => r.med), larg: longo ? 1.2 : 2, pontos: i => !longo && calculado(L[i].data), fim: v => "DESSEM " + n(v, 0) },
        { nome: "DECOMP vigente", cor: "var(--ink-2)", v: L.map(r => r.dec), larg: longo ? 1.2 : 2, fim: v => "DECOMP " + n(v, 0) },
        { nome: "Piso do PLD", cor: "var(--ink-3)", v: L.map(r => r.piso), tracejado: true, larg: 1 },
        { nome: "Desvio", cor: "var(--ink)", v: L.map(r => r.med - r.dec), opac: 0, fmt: v => sn(v, 1), semLegenda: true }], casas: 1, fmtY: v => n(v, 0) });
    // horário alinhado: mesmo eixo de dias; cada dia dividido em 24 horas (até 3 meses) ou mínimo–máximo e média (ano, todo)
    const vmax = curto ? Math.max(100, ...L.flatMap(r => horas.get(r.data) || [])) : Math.max(100, ...L.map(r => r.max));
    Q.grafico(el.querySelector("#g-hora"), { xs: L.map(r => r.data), rotX: rotXN, rotDica: d0 => `${dataBr(d0)} ${diaSem(d0)}`, h: 240, eixo: "risk-dias", titulo: "PLD horário alinhado", clique, larguraRot: 22, y0: 0, y1: vmax, mr: 74,
      antes: desenhoRev(G, modo, false),
      series: [{ nome: "Mínimo–máximo horário", cor: "var(--s1)", tipo: "faixa", lo: L.map(r => r.min), hi: L.map(r => r.max), opac: curto ? 0 : 0.2, semLegenda: curto },
        { nome: curto ? "Média do dia" : "DESSEM (média do dia)", cor: "var(--s1)", v: L.map(r => r.med), opac: curto ? 0 : 1, larg: 1.2, semLegenda: curto, fim: curto ? null : v => "DESSEM " + n(v, 0) }],
      depois: ({ svg, S, x, y, bw, m, w }) => {
        if (!curto) return; let dd = "", pen = false, fim = null;
        L.forEach((r, i) => { const v = horas.get(r.data); if (!v) { pen = false; return; } v.forEach((z, hh) => { if (z == null) { pen = false; return; } const xx = x(i) - bw / 2 + (hh + 0.5) * bw / 24; dd += `${pen ? "L" : "M"}${xx.toFixed(1)},${y(z).toFixed(1)}`; pen = true; fim = z; }); });
        S(svg, "path", { d: dd, fill: "none", stroke: "var(--s1)", "stroke-width": L.length > 40 ? 0.9 : 1.3, "stroke-linejoin": "round" });
        let pd = ""; L.forEach((r, i) => { pd += `${i ? "L" : "M"}${(x(i) - bw / 2).toFixed(1)},${y(r.piso).toFixed(1)}H${(x(i) + bw / 2).toFixed(1)}`; }); S(svg, "path", { d: pd, fill: "none", stroke: "var(--ink-3)", "stroke-dasharray": "4 3" });
        if (fim != null) S(svg, "text", { x: w - m.r + 5, y: y(fim) + 3.5, class: "g-fim", style: "fill:var(--s1)" }, "DESSEM " + n(fim, 0)); },
      casas: 1, fmtY: v => n(v, 0) });
    el.querySelectorAll("[data-hper]").forEach(b => b.onclick = () => { UI_HJ.per = b.dataset.hper; desenhar(); });
    ligarRec(el); desenharDesvio();
  };
  // acompanhamento de rotina (o primeiro cartão): PLD horário em mapa de calor (horas × dias) e, alinhados aos dias, a carga
  // líquida (média do dia e na ponta, em barras lado a lado) e o PLD (média do dia, ponta e DECOMP). Últimos 6 meses (perfis_dia).
  const desenharRotina = () => {
    const box = el.querySelector("#hj-rot"); if (!box) return;   // (dias do período e dados alinhados por data)
    if (!D.perfis_dia) { box.innerHTML = `<p class="fraco">Carregando o PLD hora a hora…</p>`; carregarPerfis().then(() => { if (box.isConnected) desenharRotina(); }); return; }
    const sub = (s => SUBN[s] ? s : "SE")(Q.selecao(wid, { sub: "SE" }, gp).sub), PP = D.perfis_dia.pld[sub] || {}, ms = Object.keys(PP).sort().reverse();
    if (!UI_HJ.rotMes || (UI_HJ.rotMes !== "u30" && !ms.includes(UI_HJ.rotMes))) UI_HJ.rotMes = "u30";
    // "últimos 30 dias": junta os meses e fica com os 30 dias mais recentes (o mês corrente no começo tem poucos dias)
    const juntar = src => { if (!src) return null; const ks = UI_HJ.rotMes === "u30" ? Object.keys(src).sort() : [UI_HJ.rotMes]; const o = { dias: [], tipos: [], v: [] };
      ks.forEach(k => { const x = src[k]; if (!x) return; o.dias.push(...x.dias); o.tipos.push(...(x.tipos || [])); o.v.push(...x.v); });
      if (UI_HJ.rotMes === "u30") { const c = Math.max(0, o.dias.length - 30); o.dias = o.dias.slice(c); o.tipos = o.tipos.slice(c); o.v = o.v.slice(c); } return o.dias.length ? o : null; };
    const mes = UI_HJ.rotMes === "u30" ? ms[0] : UI_HJ.rotMes, P = juntar(PP), subCl = ["SIN", "SE", "S", "NE", "N"].includes(UI_HJ.rotCl) ? UI_HJ.rotCl : "SIN";
    const alinha = o => o ? P.dias.map(d => { const i = o.dias.indexOf(d); return i >= 0 ? o.v[i] : null; }) : null;
    const DCv = alinha(juntar(D.perfis_dia.decomp[sub])), CLv = alinha(juntar(D.perfis_dia.carga_liquida[subCl]));
    const DC = DCv ? { v: DCv.map(v => v || []) } : null, CL = CLv && CLv.some(Boolean) ? { v: CLv.map(v => v || []) } : null, nomeP = UI_HJ.rotMes === "u30" ? "dos 30 dias" : "do mês";
    const dias = P.dias, med = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
    const mDia = P.v.map(med), mPonta = P.v.map(v => med(PONTA_H.map(h => v[h]))), dDia = DC ? DC.v.map(med) : dias.map(() => null);
    const gw = x => x == null ? null : x / 1000, clDia = CL ? CL.v.map(v => gw(med(v))) : null, clPonta = CL ? CL.v.map(v => gw(med(PONTA_H.map(h => v[h])))) : null;
    const todos = P.v.flat().filter(x => x != null).sort((a, b) => a - b), q = f => todos[Math.floor(f * (todos.length - 1))], lo = q(0.05), hi = q(0.95), tt = v => Math.max(0, Math.min(1, (v - lo) / ((hi - lo) || 1)));
    const cel = (v, dica, cls = "") => v == null ? `<td class="${cls}"></td>` : `<td class="${cls}${tt(v) > 0.6 ? " esc" : ""}" style="--t:${(6 + 82 * tt(v)).toFixed(0)}%" data-dica="${esc(dica)}">${n(v, 0)}</td>`;
    const ult = mes === ms[0], dlt = mDia.map((v, i) => v != null && dDia[i] != null ? v - dDia[i] : null), dmax = Math.max(1, ...dlt.filter(v => v != null).map(Math.abs));
    box.innerHTML = `<div class="cartao-cab"><h2>${Q.botaoGrupo(wid, gp)}Acompanhamento diário · PLD hora a hora · ${SUBN[sub]}</h2><div class="ctl">${Q.seletor(wid, "sub", SUBS, sub, "Submercado")}
        <select class="campo sel-mes" data-rmes aria-label="Período"><option value="u30"${UI_HJ.rotMes === "u30" ? " selected" : ""}>Últimos 30 dias</option>${ms.map(m => `<option value="${m}"${m === UI_HJ.rotMes ? " selected" : ""}>${rot(m)}${m === ms[0] ? " (corrente)" : ""}</option>`).join("")}</select></div></div>
      <div class="tab-rola livre"><table class="calor hj-calor"><thead><tr><th>hora</th>${dias.map((d, i) => `<th class="${P.tipos[i] === "útil" ? "" : "fds"}" data-dica="${esc(`${dataBr(d)} ${diaSem(d)} · ${P.tipos[i]}`)}">${d.slice(8, 10)}<small>${diaSem(d)[0]}</small></th>`).join("")}<th class="med">média</th></tr></thead><tbody>
        ${HORAS.map(h => `<tr class="${PONTA_H.includes(h) ? "hp" : VALE_H.includes(h) ? "hv" : ""}"><th>${h}h</th>${dias.map((d, i) => cel(P.v[i][h], `${dataBr(d)} ${diaSem(d)} · ${h}h: R$ ${n(P.v[i][h], 1)}`)).join("")}${cel(med(P.v.map(v => v[h])), `Média ${nomeP} às ${h}h: R$ ${n(med(P.v.map(v => v[h])), 1)}`, "med")}</tr>`).join("")}
        <tr class="tot"><th>média</th>${dias.map((d, i) => cel(mDia[i], `${dataBr(d)}: média do dia R$ ${n(mDia[i], 1)}`)).join("")}${cel(med(mDia), `Média ${nomeP}: R$ ${n(med(mDia), 1)}`, "med")}</tr>
        <tr><th>ponta</th>${dias.map((d, i) => cel(mPonta[i], `${dataBr(d)}: ponta 18h–21h R$ ${n(mPonta[i], 1)}`)).join("")}${cel(med(mPonta), `Ponta média ${nomeP}: R$ ${n(med(mPonta), 1)}`, "med")}</tr>
        <tr class="dec"><th>DECOMP</th>${dias.map((d, i) => `<td class="dec" data-dica="${esc(`${dataBr(d)}: DECOMP vigente R$ ${n(dDia[i], 1)}`)}">${dDia[i] == null ? "" : n(dDia[i], 0)}</td>`).join("")}<td class="med dec" data-dica="${esc(`DECOMP médio ${nomeP}: R$ ${n(med(dDia), 1)}`)}">${n(med(dDia), 0)}</td></tr>
        <tr class="hj-dlt"><th data-dica="DESSEM (média do dia) − DECOMP vigente">desvio</th>${dias.map((d, i) => `<td class="hj-dlt" style="${dlt[i] == null ? "" : `background:color-mix(in oklch, ${dlt[i] < 0 ? "var(--s1)" : "var(--ruim)"} ${Math.round(Math.min(1, Math.abs(dlt[i]) / dmax) * 45)}%, var(--surface))`}" data-dica="${esc(`${dataBr(d)}: média do dia − DECOMP = R$ ${dlt[i] == null ? "—" : sn(dlt[i], 1)}`)}">${dlt[i] == null ? "" : sn(dlt[i], 0)}</td>`).join("")}<td class="med hj-dlt" data-dica="${esc(`Média ${nomeP}: R$ ${sn(med(dlt), 1)}`)}">${sn(med(dlt), 0)}</td></tr></tbody></table></div>
      <p class="cartao-nota">R$/MWh. Cada coluna é um dia (letra = dia da semana; sábados e domingos/feriados em cinza) e cada linha uma hora; ponta 18h–21h marcada em vermelho e vale 8h–15h em azul à esquerda. Cor de um só tom, do claro (≤ ${n(lo, 0)}) ao forte (≥ ${n(hi, 0)}), percentis 5 e 95 do mês.${ult ? ` Mês corrente até ${dataBr(dias[dias.length - 1])}.` : ""}</p>
      <div class="hj-rot-g"><h3 class="pf-h3">PLD do dia · R$/MWh</h3><div id="g-rpld"></div>
        <div class="sim-h-cab"><h3 class="pf-h3">Carga líquida · GW</h3><span class="seg mini" role="group" aria-label="Carga líquida de">${[["SIN", "SIN"], ["SE", "SE"], ["S", "S"], ["NE", "NE"], ["N", "N"]].map(([k, t]) => `<button type="button" data-rcl="${k}" aria-pressed="${k === UI_HJ.rotCl}">${t}</button>`).join("")}</span></div><div id="g-rcl"></div></div>
      <p class="cartao-nota">Mesmos dias do mapa, mira compartilhada. Carga líquida = demanda − renováveis (eólica, solar e MMGD); barras: a média do dia e a média da ponta, com o valor escrito; contornado, o dia de maior PLD médio do período. A previsão de carga líquida dos próximos dias entra aqui, tracejada, quando o app passar a publicá-la. Clique num dia para o detalhe.</p>`;
    const xs = dias, rotXd = (d, i) => i % Math.max(1, Math.ceil(xs.length / 16)) === 0 ? d.slice(8, 10) : "", rotD = d => `${dataBr(d)} ${diaSem(d)}`, clique = d0 => { const it = itemDia(sub, d0); if (it) { Q.item(it); Q.abrirPainel(it.id); } };
    const iMax = mDia.reduce((a, v, i) => (v != null && (a < 0 || v > mDia[a]) ? i : a), -1);
    if (clDia) Q.grafico(box.querySelector("#g-rcl"), { xs, rotX: rotXd, rotDica: rotD, h: 190, eixo: "hj-rot", larguraRot: 18, clique, ml: 44, mr: 12,
      mt: 16,
      series: [{ nome: "Média do dia", cor: "var(--s4)", v: clDia, opac: 0, fmt: v => n(v, 1) + " GW" }, { nome: "Ponta 18h–21h", cor: "var(--ponta)", v: clPonta, opac: 0, fmt: v => n(v, 1) + " GW" }],
      depois: ({ svg, S, x, y, bw, ax }) => xs.forEach((_, i) => { const w2 = Math.max(1.5, bw * 0.34); [[clDia[i], "var(--s4)", -w2], [clPonta[i], "var(--ponta)", 0]].forEach(([v, c, dx]) => { if (v == null) return;
        S(svg, "rect", { x: x(i) + dx, y: y(v), width: w2, height: Math.max(0.6, y(ax.a) - y(v)), fill: c, opacity: i === iMax ? 1 : 0.75, rx: 1, stroke: i === iMax ? "var(--ink)" : "none", "stroke-width": i === iMax ? 1 : 0 });
        S(svg, "text", { x: x(i) + dx + w2 / 2, y: y(v) - 3, "text-anchor": "middle", class: "g-val", style: `fill:${c};font-size:${xs.length > 20 ? 7.5 : 9}px` }, n(v, 0)); });
        if (i === iMax) S(svg, "text", { x: x(i), y: 10, "text-anchor": "middle", class: "g-rev-s", style: "fill:var(--ink)" }, "maior PLD"); }), casas: 1, fmtY: v => n(v, 0) });
    else box.querySelector("#g-rcl").innerHTML = `<p class="fraco">Sem carga líquida para ${subCl} em ${rot(mes)}.</p>`;
    Q.grafico(box.querySelector("#g-rpld"), { xs, rotX: rotXd, rotDica: rotD, h: 190, eixo: "hj-rot", larguraRot: 18, y0: 0, clique, ml: 44, mr: 12,   // mesmas margens da carga: dias alinhados
      mt: 18, depois: ({ svg, S, x, y }) => { const pq = xs.length > 20 ? 8 : 9.5; xs.forEach((_, i) => { [[mPonta[i], -6, "var(--ponta)"], [mDia[i], 12, "var(--s1)"]].forEach(([v, dy, c]) => { if (v == null) return;
        S(svg, "text", { x: x(i), y: y(v) + dy, "text-anchor": "middle", class: "g-val", style: `fill:${c};font-size:${pq}px` }, n(v, 0)); }); }); },
      series: [{ nome: "Média do dia", cor: "var(--s1)", v: mDia, larg: 2, pontos: true, fmt: v => "R$ " + n(v, 1) }, { nome: "Ponta 18h–21h", cor: "var(--ponta)", v: mPonta, larg: 1.6, pontos: true, fmt: v => "R$ " + n(v, 1) },
        { nome: "DECOMP vigente", cor: "var(--ink-4)", tipo: "degrau", ligar: true, tracejado: true, v: dDia, larg: 1, fmt: v => "R$ " + n(v, 1) }], casas: 1, fmtY: v => n(v, 0) });
    box.querySelector("[data-rmes]").onchange = e => { UI_HJ.rotMes = e.target.value; desenharRotina(); };
    box.querySelectorAll("[data-rcl]").forEach(b => b.onclick = () => { UI_HJ.rotCl = b.dataset.rcl; desenharRotina(); });
    box.querySelectorAll("table.hj-calor td[data-dica], table.hj-calor thead th").forEach((c, k) => { c.style.cursor = "pointer"; });
    box.querySelector("table.hj-calor").onclick = e => { const c = e.target.closest("td, th"); if (!c || !c.parentElement) return; const i = [...c.parentElement.children].indexOf(c) - 1; if (i >= 0 && i < dias.length) clique(dias[i]); };
  };
  // desvio por bloco: submercado próprio; histórico mensal (no ano, 12 meses, todo) e o mês escolhido, por dia
  const desenharDesvio = () => {
    const box = el.querySelector("#hj-desvio"); if (!box) return;
    const sub = (s => SUBN[s] ? s : "SE")(Q.selecao(widB, { sub: "SE" }, null).sub), ult = ultimo(sub).data.slice(0, 7);
    let dm = meses(sub); if (UI_HJ.hist === "ano") dm = dm.filter(r => r.mes.startsWith(ult.slice(0, 4))); if (UI_HJ.hist === "12m") dm = dm.slice(-12);
    const todosDias = D.dias_blocos[sub] || [], mesesDias = [...new Set(todosDias.map(r => r.data.slice(0, 7)))].sort().reverse();
    if (!UI_HJ.mesDias || !mesesDias.includes(UI_HJ.mesDias)) UI_HJ.mesDias = mesesDias[0];
    const dd = todosDias.filter(r => r.data.startsWith(UI_HJ.mesDias)).sort((a, b) => (a.data < b.data ? -1 : 1)), curtoH = UI_HJ.hist !== "todo", ms12 = meses(sub).slice(-12);
    box.innerHTML = `<div class="cartao-cab"><h2>Desvio por bloco de horas · ${SUBN[sub]}</h2><div class="ctl">${Q.seletor(widB, "sub", SUBS, sub, "Submercado do desvio")}</div></div>
      <div class="hj-desvio"><div><div class="sim-h-cab"><h3 class="pf-h3">Histórico mensal</h3><span class="seg mini" role="group" aria-label="Período do histórico">${[["ano", `No ano (${ult.slice(0, 4)})`], ["12m", "Últimos 12 meses"], ["todo", "Todo o histórico"]].map(([k, t]) => `<button type="button" data-hhist="${k}" aria-pressed="${k === UI_HJ.hist}">${t}</button>`).join("")}</span></div><div id="g-mensal"></div></div>
        <div><div class="sim-h-cab td-dir"><h3 class="pf-h3">${Q.u.MESL[+UI_HJ.mesDias.slice(5, 7) - 1]} de ${UI_HJ.mesDias.slice(0, 4)}, por dia${UI_HJ.mesDias === ult ? ` · até ${dataBr(ultimo(sub).data)}` : ""}</h3>
          <select class="campo sel-mes" data-hmes aria-label="Mês dos dias">${mesesDias.map(mm => `<option value="${mm}"${mm === UI_HJ.mesDias ? " selected" : ""}>${rot(mm)}${mm === ult ? " (corrente)" : ""}</option>`).join("")}</select></div><div id="g-dias"></div></div></div>
      <p class="cartao-nota">DESSEM − DECOMP vigente, R$/MWh; contribuição de cada bloco à média do mês (à esquerda) ou do dia (à direita), escalas próprias. O mês em curso aparece claro e contornado: média do realizado até o último deck (*). Mês civil; DECOMP = média das semanas vigentes ponderada pelos dias. Vale 8h–15h, ponta 18h–21h. Sem fev–mar/2023 (decks ausentes). Clique num mês ou num dia para o detalhe.</p>
      ${recolhidoR("risk-tab12", "Tabela dos últimos 12 meses", `<div id="risk-t12">${tab12(sub, ms12)}</div>`)}
      ${recolhidoR("risk-td", "Por tipo de dia: contribuição e horas abaixo ou acima do DECOMP", `<div id="risk-td">${htmlTipoDia(sub)}</div>`)}`;
    if (!D.perfis) carregarPerfis().then(() => { const t = box.querySelector("#risk-t12"); if (t && t.isConnected) t.innerHTML = tab12(sub, ms12); });
    Q.grafico(box.querySelector("#g-mensal"), { xs: dm.map(r => r.mes), rotX: (mm, i) => curtoH ? rot(mm) + (dm[i].parcial ? "*" : "") : mm.endsWith("-01") ? mm.slice(0, 4) : "", rotSempre: mm => !curtoH && mm.endsWith("-01"), rotDica: mm => { const r = dm.find(z => z.mes === mm); return `${Q.u.rotLongo(mm)}${r.parcial ? " (parcial)" : ""} · DECOMP ${n(r.decomp, 1)} · DESSEM ${n(r.dessem, 1)}`; },
      h: 260, larguraRot: curtoH ? 34 : 30, titulo: "Histórico mensal", series: seriesBlocos(dm), depois: parcialBlocos(dm), casas: 1, fmtY: v => n(v, 0),
      clique: mm => { const r = dm.find(z => z.mes === mm); if (r) { const it = itemMes(sub, r); Q.item(it); Q.abrirPainel(it.id); } } });
    Q.grafico(box.querySelector("#g-dias"), { xs: dd.map(r => r.data), rotX: (d0, i) => i % Math.max(1, Math.ceil(dd.length / 8)) === 0 ? d0.slice(8, 10) : "", rotDica: d0 => `${dataBr(d0)} ${diaSem(d0)}`, h: 260, larguraRot: 18, titulo: "Mês por dia",
      series: seriesBlocos(dd), casas: 1, fmtY: v => n(v, 0), clique: d0 => { const it = itemDia(sub, d0); if (it) { Q.item(it); Q.abrirPainel(it.id); } } });
    box.querySelectorAll("[data-hhist]").forEach(b => b.onclick = () => { UI_HJ.hist = b.dataset.hhist; desenharDesvio(); });
    box.querySelector("[data-hmes]").onchange = e => { UI_HJ.mesDias = e.target.value; desenharDesvio(); };
    ligarRec(box);
    const ligarTD = () => box.querySelectorAll("[data-td]").forEach(b => b.onclick = () => { UI_TD.per = b.dataset.td; box.querySelector("#risk-td").innerHTML = htmlTipoDia(sub); ligarTD(); });
    ligarTD();
  };
  desenhar();
  Q.ouvirVinculo(wid, el, desenhar, gp);
  Q.ouvirVinculo(widB, el, desenharDesvio, null);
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
    // por hora do dia (0h–23h): preço médio da hora no mês e, com os dias guardados (últimos meses), em quantos dias a hora
    // passou de DECOMP + R$ 100 (recorrente × pico isolado); depois, a dispersão das horas de ponta
    grafico: el => {
      const gH = document.createElement("div"), gF = document.createElement("div"), nF = document.createElement("p"), gD = document.createElement("div");
      nF.className = "det-nota"; el.append(gH, gF, nF, gD);
      const nivel = Object.fromEntries(dias("SE").filter(x => x.data.startsWith(mes)).map(x => [x.data, x]));
      const DD = ((D.dias_perfil.SE || {})[mes] || []).filter(x => x.tipo === T && nivel[x.data]);
      const corH = h => VALE_H.includes(h) ? "var(--vale)" : PONTA_H.includes(h) ? "var(--ponta)" : "var(--demais)";
      if (DD.length) {
        const med = HORAS.map(h => DD.reduce((a, x) => a + x.pld[h], 0) / DD.length), mx = HORAS.map(h => Math.max(...DD.map(x => x.pld[h])));
        const lim = x => nivel[x.data].dec + 100, freq = HORAS.map(h => DD.filter(x => x.pld[h] >= lim(x)).length);
        Q.grafico(gH, { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 160, y0: 0, titulo: "Preço médio por hora", legTitulo: `Preço por hora · ${NOME_T[T].toLowerCase()} · ${DD.length} dias`,
          series: [{ nome: "Média da hora", cor: "var(--demais)", tipo: "barra", v: med, corDe: (v, h) => corH(h), fmt: v => "R$ " + n(v, 0) }, { nome: "Maior dia (na dica)", cor: "var(--ink)", v: mx, opac: 0, semEscala: true, semLegenda: false, fmt: v => "R$ " + n(v, 0) }],
          refs: [{ v: r.decomp, nome: "DECOMP" }], fmtY: v => n(v, 0) });
        Q.grafico(gF, { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 130, y0: 0, y1: DD.length, titulo: "Frequência por hora", legTitulo: `Dias com a hora ≥ DECOMP + R$ 100 (de ${DD.length})`,
          series: [{ nome: "Dias", cor: "var(--ponta)", tipo: "barra", v: freq, corDe: (v, h) => corH(h), fmt: v => `${n(v, 0)} de ${DD.length} dias (${pct(v / DD.length)})` }], fmtY: v => n(v, 0) });
        const topo = HORAS.slice().sort((a, b) => med[b] - med[a])[0];
        nF.textContent = `Barras: preço médio de cada hora nos ${DD.length} dias de ${T} do mês (vale em azul, ponta em vermelho); o maior dia de cada hora aparece na dica. Embaixo, em quantos desses dias a hora passou do DECOMP do dia + R$ 100: barra alta = recorrente; preço médio alto com poucos dias = pico isolado. Hora mais cara em média: ${topo}h (R$ ${n(med[topo], 0)}, acima do limite em ${freq[topo]} de ${DD.length} dias).`;
      } else {
        carregarPerfis().then(() => { const v = ((D.perfis.pld || {}).SE || {})[mes]; if (!v || !gH.isConnected) return;
          Q.grafico(gH, { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 160, y0: 0, titulo: "Preço médio por hora", legTitulo: "Preço médio por hora · todos os dias do mês",
            series: [{ nome: "Média da hora", cor: "var(--demais)", tipo: "barra", v, corDe: (x, h) => corH(h), fmt: x => "R$ " + n(x, 0) }], refs: [{ v: r.decomp, nome: "DECOMP" }], fmtY: x => n(x, 0) }); });
        nF.textContent = `Preço médio de cada hora no mês, com todos os dias juntos: os preços dia a dia por hora só estão guardados para os últimos meses (${Object.keys(D.dias_perfil.SE || {}).sort().map(rot).join(", ")}), por isso aqui não há a separação por tipo de dia nem a frequência por hora.`;
      }
      if (B.length) Q.grafico(gD, { xs: B, rotX: b => n(b, 0), rotDica: b => `R$ ${n(b, 0)} a ${n(b + passo, 0)}`, h: 140, titulo: "Dispersão das horas de ponta", legTitulo: `Horas de ponta por faixa de R$ ${passo}`,
        series: [{ nome: "Horas", cor: "var(--ponta)", tipo: "barra", v: B.map(b => bins.get(b) || 0) }], casas: 0, fmtY: v => n(v, 0) });
    },
    origem: `<h4>De onde vem</h4><p><code>ponta_mensal.json</code>, <code>ponta_horas.json</code> e <code>ponta_quantis.json</code> do Risk Lab DESSEM: o PLD das horas de 18h a 21h dos dias de ${T} do mês, SE/CO.</p>` };
}

// tabela única de premissas (D090): premissa × útil, sábado, domingo/feriado, "No mês" e "Peso", a linha do desvio e, presa
// à coluna do dia útil, a sensibilidade de ponta (D093): preço da ponta útil no cenário e a régua do % dos dias úteis
function tabelaPremissas(c, R, mix) {
  const r = R._r, Dm = SIM.dec, pad = premPadrao(SIM.jan), J = D.premissas_janelas[SIM.jan];
  const absTot = Math.abs(r.vpiso) + Math.abs(r.fora) + Math.abs(r.ponta) || 1;
  const ef = (t, g) => r.porTipo[t] ? `efeito ${sn(r.porTipo[t].s * r.porTipo[t][g], 1)}` : "—";
  const campo = (k, t, val, ph, edt, rotulo, dica) => `<input type="text" class="campo cel${edt ? " dig" : ""}" inputmode="decimal" data-pk="${k}" data-pt="${t}" value="${edt ? val : ""}" placeholder="${ph}" aria-label="${esc(rotulo)}"${dica ? ` data-dica="${esc(dica)}"` : ""}>`;
  const colMes = g => `<td class="num forte">${sn(r[g], 1)}</td><td class="num">${pct(Math.abs(r[g]) / absTot)}</td>`;
  const parte = { "útil": c.parte_util, "sábado": c.parte_sabado, "domingo/feriado": c.parte_domingo };
  const esp = Math.max(Dm - c.piso, 0), fora = SIM.prem["útil"].frac_fora, foraEd = Math.abs(fora - pad["útil"].frac_fora) > 1e-6;
  const lPiso = TIPOS.map(t => { const edt = Math.abs(SIM.prem[t].horas_piso - pad[t].horas_piso) > 1e-6;
    return `<td class="num">${campo("horas_piso", t, n(SIM.prem[t].horas_piso, 1), n(pad[t].horas_piso, 1), edt, `Vale no piso · ${t}`, `Horas do vale (8h–15h) no piso por dia: média dos ${n(J[t].dias, 0)} dias de ${t} da janela.`)}<small>${ef(t, "vpiso")}</small></td>`; }).join("");
  const rt = D.ref_fora_tipo, jt = J.todos || {};
  const dicaFora = `${esp > 0 ? `${sn(fora * esp, 1)} R$/h sobre o DECOMP` : "DECOMP no piso: sem efeito"}. ${jt.espaco_fora != null && jt.espaco_fora < 20 ? `Janela de ${SIM.jan} dias no piso: ${sn(jt.desvio_fora, 0)} R$/h.` : `Janela de ${SIM.jan} dias: ${sn((jt.frac_fora || 0) * 100, 0)}%.`}${rt ? ` 12 meses por tipo: útil ${sn(rt["útil"].valor * 100, 0)}% · sáb. ${sn(rt["sábado"].valor * 100, 0)}% · dom. ${sn(rt["domingo/feriado"].valor * 100, 0)}%.` : ""} Padrão: média dos 12 meses encerrados, um número para todos os dias (D087). Efeito no mês por tipo: ${TIPOS.map(t => `${CURTO_T[t]} ${r.porTipo[t] ? sn(r.porTipo[t].s * r.porTipo[t].fora, 1) : "—"}`).join(" · ")}.`;
  const lFora = `<td class="num" colspan="3"><span class="sim-um">${campo("frac_fora", "todos", sn(fora * 100, 1), sn(pad["útil"].frac_fora * 100, 1), foraEd, "Outras horas · todos os dias", dicaFora)}<span class="info" data-dica="${esc(dicaFora)}">ⓘ</span></span><small>${esp > 0 ? `${sn(fora * esp, 1)} R$/h sobre o DECOMP` : "DECOMP no piso: sem efeito"}</small></td>`;
  const lPonta = TIPOS.map(t => { const F = SIM.fix[t].ponta, outro = Math.abs(SIM.prem[t].premio_ponta - pad[t].premio_ponta) > 0.05, edt = F != null || outro, pr = premioEf(t, "ponta", Dm);
    return `<td class="num">${campo("ponta", t, n(precoEf(t, "ponta", Dm, c.piso), 0), n(precoEf(t, "ponta", Dm, c.piso), 0), edt, `Preço da ponta · ${t}`, `Na janela: média ${n(J[t].ponta_media, 0)} · menor dia ${n(J[t].ponta_min_dia, 0)} · maior dia ${n(J[t].ponta_max_dia, 0)} · hora mais cara ${n(J[t].ponta_max_hora, 0)}. Digite um preço para fixá-lo.`)}<small>${F != null ? `fixado · prêmio ${sn(pr, 0)}` : `${n(Dm, 0)} ${pr < 0 ? "−" : "+"} ${n(Math.abs(pr), 0)}${outro ? " (histórico)" : ""}`}</small><small>${ef(t, "ponta")}</small></td>`; }).join("");
  const pu = precoEf("útil", "sens", Dm, c.piso), FS = SIM.fix["útil"].sens, dias_ = (D.ponta_dias || {})["útil"] || [], k = dias_.filter(v => v >= pu).length;
  const legSens = `PLD do mês por % dos dias úteis com a ponta em R$ ${n(pu, 0)} (clique para escolher). Nos últimos 12 meses, a ponta ficou em R$ ${n(pu, 0)} ou mais em ${pct(dias_.length ? k / dias_.length : null)} dos dias úteis (${k} de ${dias_.length}).`;
  return `<div class="tab-rola livre"><table class="tab sim-prem"><colgroup><col class="c-rot"><col span="3"><col class="c-m"><col class="c-m"></colgroup>
    <thead><tr><th>Premissa</th>${TIPOS.map(t => `<th class="num">${NOME_T[t].replace("Domingo/feriado", "Dom./feriado")}<small>${pct(parte[t])} do mês</small><small>${n(J[t].dias, 0)} dias na janela</small></th>`).join("")}<th class="num">No mês<small>R$/MWh</small></th><th class="num">Peso</th></tr></thead>
    <tbody><tr><th scope="row">Vale no piso<small>h/dia, de 8</small></th>${lPiso}${colMes("vpiso")}</tr>
      <tr><th scope="row">Outras horas<small>% do espaço · todos os dias</small></th>${lFora}${colMes("fora")}</tr>
      <tr><th scope="row">Preço da ponta<small>R$/MWh, 18h–21h</small></th>${lPonta}${colMes("ponta")}</tr>
      <tr class="sim-tot"><th scope="row">Desvio do mês</th>${TIPOS.map(t => { const d = r.porTipo[t]; return `<td class="num">${d ? sn(d.s * (d.vpiso + d.fora + d.ponta), 1) : "—"}</td>`; }).join("")}<td class="num forte">${sn(R.desvio, 1)}</td><td class="num">100%</td></tr>
      <tr class="sim-sens-l"><th scope="row">Sensibilidade<small>preço da ponta</small></th><td class="num"><input type="text" class="campo cel${FS != null ? " dig" : ""}" inputmode="decimal" data-pk="sens" data-pt="útil" value="${FS != null ? n(FS, 0) : ""}" placeholder="${n(pu, 0)}" aria-label="Preço da ponta do dia útil no estresse (R$/MWh)"></td>
        <td colspan="4" class="fraco">ponta do dia útil <span class="info" data-dica="${esc(legSens)}">ⓘ</span> · ${FS != null ? `fixado · prêmio ${sn(FS - Dm, 0)}` : `p90 de ${rot(D.sensibilidade.mes)}`}</td></tr>
      <tr class="sim-sens-l"><th scope="row"><small>% dos dias úteis</small></th><td colspan="5"><span class="regua-pct" role="group" aria-label="% dos dias úteis com a ponta nesse preço">${[0, 5, 25, 50, 75, 100].map(q => `<button type="button" data-pct="${q}" aria-pressed="${q === SIM.pct}"><b>${q}%</b>${n(mix(q / 100), 1)}</button>`).join("")}</span></td></tr></tbody></table></div>`;
}
// versão de antes da auditoria (escolhida pelo Arthur em 19/12/26): tabela de premissas e, abaixo, a sensibilidade
function tabelaPremissasV1(c, R) {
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
    <span class="regua-pct" role="group" aria-label="% dos dias úteis com a ponta nesse preço">${[0, 5, 25, 50, 75, 100].map(q => `<button type="button" data-pct="${q}" aria-pressed="${q === SIM.pct}"><b>${q}%</b>${n(mix(q / 100), 1)}</button>`).join("")}</span>
    <span class="fraco sim-sens-n">12 meses: ponta útil ≥ R$ ${n(pu, 0)} em ${pct(dias_.length ? k / dias_.length : null)} dos dias (${k} de ${dias_.length})</span></div>`;
}
// resumo para a mesa (D091): número, direção na cor e os cinco itens com o método na dica (ⓘ); alertas no pé
function resumoMesa(c, R, it, ed) {
  const h = c.h, ante = h === 1 ? "1 mês" : `${h} meses`, nomeDir = DIR[R.direcao], H = R.direcao_hist, f = R.faixa_10_90, E = R.erro_medio, ow = R.de_onde_vem, A = R.alertas;
  const inicioBt = rot((D.backtest.filter(x => x.h === h).map(x => x.mes).sort()[0]) || "2024-07"), p12 = R.premio_ponta.media_12m;
  const tot = Math.abs(ow.vpiso.valor) + Math.abs(ow.fora.valor) + Math.abs(ow.ponta.valor) || 1;
  const barra = (nome, v, p, cor) => `<div class="sim-b"><span>${nome}</span><span class="sim-trilho"><i style="width:${(Math.abs(v) / tot * 100).toFixed(1)}%;background:${cor}"></i></span><b>${sn(v, 1)}</b><em>${pct(p)}</em></div>`;
  const item = (rotulo, valor, sub, dica, extra) => `<div class="res-it"><div class="res-l">${rotulo} <span class="info" data-dica="${esc(dica)}">ⓘ</span></div><div class="res-v">${valor}${sub ? `<small>${sub}</small>` : ""}${extra || ""}</div></div>`;
  const hp = A.historico_no_piso, esp = SIM.dec - c.piso, pju = R.premio_ponta.janela["útil"], p12u = p12["útil"];
  const alertas = [A.decomp_perto_do_piso ? `DECOMP ${esp < 5 ? "no piso" : "perto do piso"}: só há espaço para prêmio; o desconto das outras horas não atua.${hp ? ` Nos ${hp.meses} meses no piso desde 2021: média ${sn(hp.media, 1)}, máx. ${sn(hp.max, 1)} (${rot(hp.mes_max)})${hp.previsao_acima_de_todos ? `; ${sn(R.desvio, 1)} fica acima de todos` : ""}.` : ""}` : null,
    A.ponta_afastada_da_media_12m ? `Prêmio da ponta útil na janela (${sn(pju, 0)}) ${pju > p12u ? "bem acima" : "bem abaixo"} da média de 12 meses (${sn(p12u, 0)}): o resultado depende disso.` : null,
    ed ? "Premissas editadas: o histórico e a faixa valem para as premissas padrão." : null].filter(Boolean);
  return `<div class="res-k">Resumo para a mesa · ${rot(c.mes)} · ${ante}</div>
    <div class="res-num" ${Q.item(it)}><b>${n(R.pld_previsto, 1)}</b><span>R$/MWh previsto · DECOMP ${n(SIM.dec, SIM.dec % 1 ? 2 : 0)} <span class="info" data-dica="${esc(`Média do PLD de ${Q.u.rotLongo(c.mes)} se o DECOMP médio do mês for R$ ${n(SIM.dec, 0)}; se o DECOMP esperado for outro, digite-o no topo. Conta: vale no piso, outras horas e ponta por tipo de dia, ponderados pelo calendário; nenhuma hora abaixo do piso.`)}">ⓘ</span></span></div>
    <div class="res-dir d-${R.direcao === "prêmio" ? "premio" : R.direcao}">${R.direcao === "neutro" ? `Neutro: ${sn(R.desvio, 1)} R$/MWh sobre o DECOMP` : `${nomeDir[0].toUpperCase() + nomeDir.slice(1)} de ${sn(R.desvio, 1)} R$/MWh`}</div>
    ${item("Direção", H.pouco_historico ? `${nomeDir[0].toUpperCase() + nomeDir.slice(1)} · pouco histórico` : `${nomeDir[0].toUpperCase() + nomeDir.slice(1)} · acertou ${pct(H.acertos_desde_mar25 / H.previsoes_desde_mar25)}`,
      H.pouco_historico ? `${H.previsoes_desde_jul24 ? `Previu ${nomeDir} ${H.previsoes_desde_jul24}× com ${ante}; acertou ${H.acertos_desde_jul24}.` : `O modelo nunca previu ${nomeDir} com ${ante}.`} ${nomeDir[0].toUpperCase() + nomeDir.slice(1)} ocorreu em ${H.meses_com_a_direcao.length} de ${H.meses_total} meses desde ${inicioBt}.` : `Previu ${nomeDir} ${H.previsoes_desde_mar25}× com ${ante}; veio ${nomeDir} em ${H.acertos_desde_mar25}.`,
      `${H.pouco_historico ? "Pouco histórico = menos de 5 previsões da mesma direção desde mar/2025. " : `Previsões de ${nomeDir} com ${ante} desde mar/2025 (regime atual). `}Backtest fora da amostra com o DECOMP realizado; direção pela zona neutra de ±5 R$/MWh sobre o DECOMP.`)}
    ${item("Faixa provável", `${n(f[0], 0)} a ${n(f[1], 0)}`, "", `Do 10º ao 90º percentil dos erros (previsto − oficial) dos meses já encerrados com ${ante} de antecedência, somados ao previsto${f[0] <= c.piso + 0.5 ? `; o limite de baixo é o piso (${n(c.piso, 2)})` : ""}. Erro médio de ${n(E.antecedencia, 1)}${h > 1 && E.um_mes != null ? ` (com 1 mês: ${n(E.um_mes, 0)})` : ""}.`)}
    ${item("De onde vem", "", "", `Contribuição de cada grupo de horas ao desvio do mês (R$/MWh), já ponderada pelo calendário. Comparação: trocando só o prêmio da ponta pela média dos 12 meses encerrados (útil / sáb. / dom.: ${TIPOS.map(t => sn(p12[t], 0)).join(" / ")}), o PLD seria ${n(R.pld_ponta_na_media_12m, 1)}.`,
      barra("Ponta", ow.ponta.valor, ow.ponta.peso, "var(--ponta)") + barra("Outras horas", ow.fora.valor, ow.fora.peso, "var(--demais)") + barra("Vale no piso", ow.vpiso.valor, ow.vpiso.peso, "var(--vale)"))}
    ${item("Estresse de ponta", SIM.pct > 0 ? `ponta útil a R$ ${n(R.sensibilidade.preco_ponta_util, 0)} em ${n(SIM.pct, 0)}% dos dias → <b>${n(R.sensibilidade.pld, 1)}</b> (${sn(R.sensibilidade.pld - R.pld_previsto, 1)})` : "escolha o % na régua da tabela", "",
      `${SIM.fix["útil"].sens == null ? `R$ ${n(R.sensibilidade.preco_ponta_util, 0)} = p90 das horas de ponta (18h–21h) dos dias úteis do mês corrente. ` : ""}Conta: (1 − p) × previsto + p × cenário com a ponta no preço escolhido.`)}
    ${item("Quando muda", c.rv0_publicada ? `RV0 publicada em ${ddmm(c.rv0)}` : `RV0 ~${ddmm(c.rv0)}`, c.rv0_publicada ? `Erro médio de 1 mês: R$ ${n(E.um_mes, 0)}.` : `Erro médio R$ ${n(E.antecedencia, 0)} → R$ ${n(E.apos_rv0, 0)} após a RV0.`,
      `${c.rv0_publicada ? "" : `Até a RV0 de ${rot(c.mes)} sair, vale a precisão de ${ante}; depois, a de ${h - 1} ${h - 1 === 1 ? "mês" : "meses"}. `}Antecedência contada pela RV0: 1 mês se a RV0 do mês já saiu; senão, 1 + as RV0 ainda não publicadas até a do mês (D057).`)}
    ${alertas.length ? `<ul class="sim-al">${alertas.map(a => `<li>${a}</li>`).join("")}</ul>` : ""}`;
}
// dias do mês (D095): cada dia recebe o dia típico do seu tipo; a média dos dias é o PLD previsto; CSV para o Excel em português
function htmlDiasMes(c, R, diasM) {
  const N = diasM.length || 1, pldMes = Math.max(diasM.reduce((a, x) => a + x.pld_dia, 0) / N, c.piso), confere = Math.abs(pldMes - R.pld_previsto) < 0.05;
  const estMes = Math.max(diasM.reduce((a, x) => a + x.pld_dia_esperado_com_pct, 0) / N, c.piso), pu = R.sensibilidade.preco_ponta_util;
  const nU = diasM.filter(x => x._cod === "u").length, nS = diasM.filter(x => x._cod === "s").length;
  return `<div class="sim-h-cab"><span class="fraco">${nU} úteis, ${nS} sábados, ${diasM.length - nU - nS} domingos e feriados · média dos dias <b>${n(pldMes, 1)}</b>${confere ? " = PLD previsto ✓" : ""}</span><button type="button" class="btn mini" data-csv>Baixar CSV</button></div>
    <div class="tab-rola livre"><table class="tab compacta"><thead><tr><th>Data</th><th>Tipo</th><th class="num">Piso<small>h/dia</small></th><th class="num">Outras<small>R$</small></th><th class="num">Ponta<small>R$</small></th><th class="num">PLD dia<small>R$/MWh</small></th><th class="num" data-dica="PLD esperado do dia útil com a ponta em R$ ${n(pu, 0)} em ${n(SIM.pct, 0)}% dos dias úteis">Estresse ${n(SIM.pct, 0)}%<small>ponta ${n(pu, 0)}</small></th></tr></thead>
    <tbody>${diasM.map(x => `<tr class="${x._cod === "u" ? "" : "fds"}"><td>${ddmm(x.data)} ${x.dia}</td><td>${x.tipo}</td><td class="num">${n(x.horas_piso, 1)}</td><td class="num">${n(x.outras_horas, 1)}</td><td class="num">${n(x.ponta, 1)}</td><td class="num forte">${n(x.pld_dia, 1)}</td><td class="num">${n(x.pld_dia_esperado_com_pct, 1)}</td></tr>`).join("")}
      <tr class="sim-tot"><td colspan="5">Média dos ${diasM.length} dias${confere ? " = PLD previsto ✓" : ""}</td><td class="num forte">${n(pldMes, 1)}</td><td class="num">${n(estMes, 1)}</td></tr></tbody></table></div>
    <p class="cartao-nota">No modelo, todos os dias do mesmo tipo têm o mesmo preço: a tabela mostra como o PLD do mês se forma pelo calendário, não uma previsão de cada dia. PLD do dia = [horas do vale no piso × piso + (20 − horas no piso) × outras horas + 4 × ponta] ÷ 24. A última coluna é o PLD esperado de cada dia útil com a ponta em R$ ${n(pu, 0)} em ${n(SIM.pct, 0)}% dos dias úteis; a média dela é o PLD com a sensibilidade.</p>`;
}
function baixarCsvDias(c, R, diasM) {
  const J = D.premissas_janelas[SIM.jan], f = (v, k = 2) => v == null || !isFinite(v) ? "" : v.toFixed(k).replace(".", ","), N = diasM.length || 1, pu = R.sensibilidade.preco_ponta_util;
  const pldMes = Math.max(diasM.reduce((a, x) => a + x.pld_dia, 0) / N, c.piso), sens = Math.max(diasM.reduce((a, x) => a + x.pld_dia_esperado_com_pct, 0) / N, c.piso);
  const meta = [["Simulação do PLD médio do mês (SE/CO)", ""], ["Mês", c.mes], ["DECOMP médio digitado (R$/MWh)", f(SIM.dec)], ["Piso (R$/MWh)", f(c.piso)], ["Premissas", `janela de ${SIM.jan} dias (${dataBr(J.inicio)} a ${dataBr(J.fim)})${editado() ? ", editadas" : ""}`],
    ["Desconto das outras horas (% do espaço)", f(SIM.prem["útil"].frac_fora * 100, 1)], ["PLD previsto do mês (R$/MWh)", f(pldMes)], ["Sensibilidade", `ponta útil a R$ ${f(pu, 0)} em ${SIM.pct}% dos dias úteis: ${f(sens)} R$/MWh`]];
  const cab = ["Data", "Dia", "Tipo", "Vale no piso (h/dia)", "Outras horas (R$/MWh)", "Ponta 18h-21h (R$/MWh)", "PLD do dia (R$/MWh)", `PLD do dia com a ponta útil a R$ ${f(pu, 0)} o dia todo (R$/MWh)`, `PLD esperado do dia com a ponta útil a R$ ${f(pu, 0)} em ${SIM.pct}% dos dias úteis (R$/MWh)`];
  const linhas = diasM.map(x => [`${x.data.slice(8, 10)}/${x.data.slice(5, 7)}/${x.data.slice(0, 4)}`, x.dia, x.tipo, f(x.horas_piso, 1), f(x.outras_horas), f(x.ponta), f(x.pld_dia), x._cod === "u" ? f(x.pld_dia_ponta_estressada) : "", f(x.pld_dia_esperado_com_pct)]);
  const txt = "﻿" + [...meta.map(m => m.join(";")), "", cab.join(";"), ...linhas.map(l => l.join(";")), ["Média", "", "", "", "", "", f(pldMes), "", f(sens)].join(";")].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" })); a.download = `simulacao_pld_${c.mes}_decomp${Math.round(SIM.dec)}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// dispersão das horas de ponta do mês escolhido: bolhas por faixa de preço (tamanho = número de horas), p10, p50, p90 e DECOMP
function dispersaoPonta(el, mes, T) {
  const vs = ((D.ponta_horas || {})[mes] || {})[T] || [], Qn = ((D.ponta_quantis || {})[mes] || {})[T] || [], r = (D.ponta_mensal[T] || []).find(x => x.mes === mes), S = Q.S;
  const w = Math.max(320, Math.round(el.clientWidth || 700)), h = 170, m = { l: 16, r: 16, t: 50, b: 24 };
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Dispersão das horas de ponta"></svg>`; const svg = el.firstElementChild;
  if (!vs.length) { S(svg, "text", { x: w / 2, y: h / 2, "text-anchor": "middle", class: "g-eixo" }, "sem horas de ponta para esse tipo de dia no mês"); return; }
  const lo = Math.min(...vs, r ? r.decomp : vs[0]), hi = Math.max(...vs, r ? r.decomp : vs[0]), amp = hi - lo, passoB = amp > 600 ? 25 : amp > 250 ? 10 : 5;
  const tick = amp > 1000 ? 200 : amp > 400 ? 100 : amp > 150 ? 50 : 20, a = Math.floor(lo / tick) * tick, b = Math.ceil(hi / tick) * tick || tick, x = v => m.l + (w - m.l - m.r) * (v - a) / (b - a), yc = (m.t + h - m.b) / 2 + 4;
  for (let t = a; t <= b; t += tick) { S(svg, "line", { x1: x(t), x2: x(t), y1: m.t - 4, y2: h - m.b, class: "g-grade" }); S(svg, "text", { x: x(t), y: h - 7, "text-anchor": "middle", class: "g-eixo" }, n(t, 0)); }
  const marcas = [[Qn[0], "p10", "var(--ink-2)"], [Qn[1], "p50", "var(--s1)"], [Qn[2], "p90", "var(--ink-2)"], ...(r ? [[r.decomp, "DECOMP", "var(--ink-3)"]] : [])].filter(z => z[0] != null), usados = [];
  marcas.forEach(([v, t, cor]) => { const xx = x(v); S(svg, "line", { x1: xx, x2: xx, y1: m.t - 6, y2: h - m.b, stroke: cor, "stroke-width": t === "DECOMP" ? 1.2 : 1.6, "stroke-dasharray": t === "DECOMP" ? "4 3" : null });
    const nv = usados.filter(u => Math.abs(u - xx) < 64).length; usados.push(xx); S(svg, "text", { x: xx, y: m.t - 10 - nv * 11, "text-anchor": "middle", class: "g-rev-t", style: `fill:${cor}` }, `${t} ${n(v, 0)}`); });
  const bins = new Map(); vs.forEach(v => { const k = Math.floor(v / passoB) * passoB; bins.set(k, (bins.get(k) || 0) + 1); }); const maxC = Math.max(...bins.values());
  [...bins.entries()].sort((p, q) => p[0] - q[0]).forEach(([k, c]) => { const bo = S(svg, "circle", { cx: x(k + passoB / 2), cy: yc, r: 3 + 13 * Math.sqrt(c / maxC), fill: "color-mix(in oklch, var(--ponta) 50%, transparent)", stroke: "var(--ponta)", "stroke-width": 1 });
    Q.dica(bo, `<b>R$ ${n(k, 0)} a ${n(k + passoB, 0)}</b><br>${c} ${c === 1 ? "hora" : "horas"} (${pct(c / vs.length)} das horas de ponta do mês)`); });
}

function abaSimulador(el) {
  iniciarSim();
  el.innerHTML = `<div id="sim-topo"></div>
    <div class="cartao" id="sim-pm"></div>
    <div class="cartao" id="sim-hist"></div>
    <div id="sim-mm"></div>
    <p class="cartao-nota">Análise estatística, não é PLD oficial. O PLD horário é publicado pela CCEE com os decks do DESSEM.</p>`;
  const topo = el.querySelector("#sim-topo");
  const janelas = Object.keys(D.premissas_janelas).filter(x => /^\d+$/.test(x)).sort((a, b) => a - b);
  const desenharTopo = foco => {
    const it = itemSim(SIM.mes, SIM.dec), { c, R, mix, ed, diasM } = simular(SIM.mes, SIM.dec), f = R.faixa_10_90, J = D.premissas_janelas[SIM.jan], ante = c.h === 1 ? "1 mês" : `${c.h} meses`, H = R.direcao_hist;
    const sensTxt = SIM.pct > 0 ? ` Com a ponta do dia útil em R$ ${n(R.sensibilidade.preco_ponta_util, 0)} em ${n(SIM.pct, 0)}% dos dias úteis, ${n(R.sensibilidade.pld, 1)}.` : "";
    const ow = R.de_onde_vem;
    const tot = Math.abs(ow.vpiso.valor) + Math.abs(ow.fora.valor) + Math.abs(ow.ponta.valor) || 1;
    const barra = (nome, v, cor) => `<div class="sim-b"><span>${nome}</span><span class="sim-trilho"><i style="width:${(Math.abs(v) / tot * 100).toFixed(1)}%;background:${cor}"></i></span><b>${sn(v, 1)}</b></div>`;
    const al = R.alertas, hp = al.historico_no_piso, pju = R.premio_ponta.janela["útil"], p12u = R.premio_ponta.media_12m["útil"], esp = SIM.dec - c.piso;
    const alertas = [al.decomp_perto_do_piso ? `DECOMP ${esp < 5 ? "no piso" : "perto do piso"}: só há espaço para prêmio; o desconto das outras horas não atua.${hp ? ` Nos ${hp.meses} meses no piso desde 2021: média ${sn(hp.media, 1)}, máx. ${sn(hp.max, 1)} (${rot(hp.mes_max)}).` : ""}` : null,
      al.ponta_afastada_da_media_12m ? `Prêmio da ponta útil (${sn(pju, 0)}) ${pju > p12u ? "bem acima" : "bem abaixo"} da média de 12 meses (${sn(p12u, 0)}): o resultado depende disso.` : null,
      ed ? "Premissas editadas: o histórico de acerto e a faixa valem para as premissas padrão." : null].filter(Boolean);
    topo.innerHTML = `<div class="cartao sim-ent"><div class="sim-linha"><span class="rot-seg">Mês</span><span class="seg">${D.calendario.map(x => `<button type="button" data-mes="${x.mes}" aria-pressed="${x.mes === SIM.mes}" data-dica="${x.h} ${x.h === 1 ? "mês" : "meses"} de antecedência">${rot(x.mes)}</button>`).join("")}</span>
          <label class="rot-seg" for="sim-dec">DECOMP médio</label><input type="text" id="sim-dec" class="campo cel curto" inputmode="decimal" value="${n(SIM.dec, SIM.dec % 1 ? 2 : 0)}" aria-describedby="sim-dec-n">
          <button type="button" class="btn mini" id="sim-vig" data-dica="DECOMP vigente na semana do último dia">Vigente ${n(D.referencia[0].decomp_vigente, 2)}</button></div>
        <div class="sim-linha"><span class="rot-seg">Janela das premissas</span><span class="seg mini">${janelas.map(j => `<button type="button" data-jan="${j}" aria-pressed="${j === SIM.jan}">${j} dias${+j === D.janela_padrao ? " (padrão)" : ""}</button>`).join("")}</span>
          <span class="fraco">${dataBr(J.inicio)} a ${dataBr(J.fim)} · piso ${n(c.piso, 2)}${c.piso_estimado ? " (estimado)" : ""} · ${c.rv0_publicada ? `RV0 publicada em ${ddmm(c.rv0)}` : `RV0 prevista ~${ddmm(c.rv0)}`}</span>
          ${ed ? `<span class="tag ed">premissas editadas</span>` : ""}<button type="button" class="btn mini" id="sim-padrao" ${ed || SIM.jan !== String(D.janela_padrao) || SIM.pct !== D.sensibilidade.pct ? "" : "disabled"} data-dica="Volta às premissas padrão: janela de ${D.janela_padrao} dias, sem edições, estresse em ${D.sensibilidade.pct}%">↺ Premissas padrão</button></div>
        <p class="fraco" id="sim-dec-n">Digite e tecle Enter (Esc desfaz). Em branco, cada premissa usa o padrão da janela (cinza); digitada, fica em negrito.</p></div>
      <div class="resposta quatro enxuta">
        <div class="resp-it" ${Q.item(it)}><span class="resp-rot">PLD médio previsto · ${rot(SIM.mes)} · SE/CO</span><span class="resp-val">R$ ${n(R.pld_previsto, 1)}</span>
          <span class="resp-sub d-neutro">${seta(R.desvio, 5)} ${DIR[R.direcao]} de ${sn(R.desvio, 1)} sobre o DECOMP de ${n(SIM.dec, 0)}</span>${Q.frescor(D.estado.gerado_em, 7, "Premissas").html}</div>
        <div class="resp-it" ${Q.item({ ...it, id: it.id + ":sens", titulo: `Estresse da ponta · ${rot(SIM.mes)}`, valor: `R$ ${n(R.sensibilidade.pld, 1)}` })}><span class="resp-rot">Com estresse na ponta</span><span class="resp-val">R$ ${n(R.sensibilidade.pld, 1)}</span><span class="resp-sub">${n(R.sensibilidade.pct_dias_uteis, 0)}% dos dias úteis com a ponta a R$ ${n(R.sensibilidade.preco_ponta_util, 0)}</span></div>
        <div class="resp-it" ${Q.item({ ...it, id: it.id + ":faixa", titulo: `Faixa provável · ${rot(SIM.mes)}`, valor: `${n(f[0], 0)} a ${n(f[1], 0)}` })}><span class="resp-rot">Faixa 10–90%</span><span class="resp-val">${n(f[0], 0)}–${n(f[1], 0)}</span><span class="resp-sub">erro histórico com ${c.h} ${c.h === 1 ? "mês" : "meses"} de antecedência</span></div>
        <div class="resp-it" ${Q.item({ ...it, id: it.id + ":dir", titulo: "Direção no histórico" })}><span class="resp-rot">Direção acertada desde mar/25</span><span class="resp-val">${R.direcao_hist.acertos_desde_mar25} de ${R.direcao_hist.previsoes_desde_mar25}</span><span class="resp-sub">${R.direcao_hist.pouco_historico ? "pouco histórico nesta direção" : `erro médio ${n(R.erro_medio.antecedencia, 1)}`}</span></div>
      </div>
      <div class="sim-grade"><div class="cartao"><div class="cartao-cab"><h2>Premissas do mês e o peso de cada uma</h2><span class="fraco">R$/MWh na média do mês</span></div>
          ${tabelaPremissasV1(c, R)}${linhaSens(c, R, mix)}</div>
        <div class="cartao"><div class="cartao-cab"><h2>De onde vem o desvio</h2></div>
          ${barra("Vale no piso", ow.vpiso.valor, "var(--vale)")}${barra("Outras horas", ow.fora.valor, "var(--demais)")}${barra("Ponta 18h–21h", ow.ponta.valor, "var(--ponta)")}
          <p class="cartao-nota">Com o prêmio da ponta na média de 12 meses (${TIPOS.map(t => sn(R.premio_ponta.media_12m[t], 0)).join(" / ")}): PLD ${n(R.pld_ponta_na_media_12m, 1)}.</p>
          ${alertas.length ? `<ul class="sim-al">${alertas.map(a => `<li>${a}</li>`).join("")}</ul>` : `<p class="cartao-nota">Sem alertas da conta para estas premissas.</p>`}</div></div>
      ${recolhidoR("sim-dias", "Ver os dias do mês", `<div id="sim-dias">${htmlDiasMes(c, R, diasM)}</div>`)}`;

    topo.querySelectorAll(".resposta.quatro .resp-rot, .resposta.quatro .resp-sub").forEach(x => { if (!x.dataset.dica) x.dataset.dica = x.textContent.trim(); });
    ligarTopo(c, R, diasM);
    if (foco) { const i = topo.querySelector(`[data-pk="${foco.k}"][data-pt="${foco.t}"]`) || (foco.k === "dec" ? topo.querySelector("#sim-dec") : null); if (i) { i.focus(); i.select && i.select(); } }
  };
  const aplicarPrem = i => {
    const k = i.dataset.pk, t = i.dataset.pt, v = Q.u.parseNum(i.value), pad = premPadrao(SIM.jan);
    if (k === "horas_piso") SIM.prem[t].horas_piso = v == null ? pad[t].horas_piso : Math.min(Math.max(v, 0), 8);
    else if (k === "frac_fora") TIPOS.forEach(u => { SIM.prem[u].frac_fora = v == null ? pad[u].frac_fora : v / 100; });
    else if (k === "ponta") { SIM.fix[t].ponta = v == null ? null : Math.max(v, 0); if (v == null) SIM.prem[t].premio_ponta = pad[t].premio_ponta; }
    else if (k === "sens") SIM.fix["útil"].sens = v == null ? null : Math.max(v, 0);
  };
  const tudo = () => { desenharTopo(); desenharHist(); desenharMM(); };
  function ligarTopo(c, R, diasM) {
    topo.querySelectorAll("[data-mes]").forEach(b => b.onclick = () => { SIM.mes = b.dataset.mes; tudo(); });
    topo.querySelectorAll("[data-jan]").forEach(b => b.onclick = () => { voltarPadrao(b.dataset.jan); tudo(); });
    topo.querySelector("#sim-padrao").onclick = () => { voltarPadrao(); tudo(); };
    topo.querySelector("#sim-vig").onclick = () => { SIM.dec = decVigente(); tudo(); };
    topo.querySelectorAll("[data-pct]").forEach(b => b.onclick = () => { SIM.pct = +b.dataset.pct; desenharTopo(); });
    const csv = topo.querySelector("[data-csv]"); if (csv) csv.onclick = () => baixarCsvDias(c, R, diasM);
    ligarRec(topo);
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

  // histórico das premissas: etiquetas das janelas, médias móveis da ponta, a ponta de cada dia (60 dias), horas no piso e
  // desconto lado a lado, cada um com os dias da janela embaixo; o período vale para todos os gráficos do bloco
  const hist = el.querySelector("#sim-hist");
  function desenharHist() {
    const T = UI_SIM.tpj, PJ = D.ponta_janelas[T], R12 = PJ.ref12, HP = D.premissas_hist, iC = Object.fromEntries(HP.colunas.map((c, i) => [c, i]));
    const c = D.calendario.find(x => x.mes === SIM.mes), ult = k => PJ[k][PJ[k].length - 1], J = D.premissas_janelas[SIM.jan];
    const TR = D.trajetoria, iT = Object.fromEntries(TR.colunas.map((cc, i) => [cc, i])), naJan = r => r[0] >= J.inicio && r[0] <= J.fim, diasJ = TR.dias.filter(naJan), d60 = TR.dias.slice(-60);
    const JN = [["7", "7 dias", "var(--s4)"], ["14", "14 dias", "var(--s1)"], ["30", "30 dias", "var(--s3)"], ["60", "60 dias", "var(--ink-2)"]];
    const pad = D.ref_fora["útil"], rt = D.ref_fora_tipo;
    hist.innerHTML = `<div class="cartao-cab"><h2>Histórico das premissas · janela móvel de ${HP.janela} dias</h2><div class="ctl">${segUI("per", [["6m", "6 meses"], ["12m", "12 meses"], ["todo", "Desde jan/2025"]], UI_SIM.per, "Período dos gráficos")}</div></div>
      <div class="sim-h-cab"><h3>Preço da ponta (${NOME_T[T].toLowerCase()}): médias móveis de 7, 14, 30 e 60 dias · R$/MWh</h3>${segUI("tpj", TIPOS_SEG, T, "Tipo de dia da ponta")}</div>
      <div class="chips-pj">${JN.map(([k, nome, cor]) => { const p = ult(k + "p"), sel = SIM.fix[T].ponta == null && Math.abs(SIM.prem[T].premio_ponta - p) < 0.05;
        return `<button type="button" data-chip="${p}" aria-pressed="${sel}" style="--c:${cor}" data-dica="Média R$ ${n(ult(k), 0)} com DECOMP médio ${n(ult(k + "d"), 0)} nesses dias; prêmio ${sn(p, 0)}; com o DECOMP digitado (${n(SIM.dec, 0)}): R$ ${n(Math.max(SIM.dec + p, c.piso), 0)}. Clique para usar este prêmio."><small>${nome}${+k === D.janela_padrao ? " · premissa" : ""}</small>R$ ${n(ult(k), 0)}<small>prêmio ${sn(p, 0)} → ${n(Math.max(SIM.dec + p, c.piso), 0)}</small></button>`; }).join("")}
        <button type="button" data-chip="${R12.premio}" aria-pressed="${SIM.fix[T].ponta == null && Math.abs(SIM.prem[T].premio_ponta - R12.premio) < 0.05}" style="--c:var(--am)" data-dica="Média dos 12 meses encerrados (${rot(R12.de)} a ${rot(R12.ate)}), DECOMP médio ${n(R12.decomp, 0)}"><small>12 meses</small>R$ ${n(R12.valor, 0)}<small>prêmio ${sn(R12.premio, 0)} → ${n(Math.max(SIM.dec + R12.premio, c.piso), 0)}</small></button></div>
      <div id="g-pj"></div>
      <h3 class="pf-h3">Preço da ponta em cada dia, últimos ${d60.length} dias · em destaque, os ${diasJ.length} dias da janela (${ddmm(J.inicio)} a ${ddmm(J.fim)}) · cor = tipo de dia</h3><div id="g-tr-ponta"></div>
      <p class="cartao-nota">${NOME_T[T]}: preço médio das horas de 18h a 21h; cada ponto usa só os dias anteriores à data. O simulador usa o prêmio sobre o DECOMP (preço − DECOMP médio dos mesmos dias) e soma ao DECOMP digitado: a média de ${D.janela_padrao} dias é R$ ${n(ult(String(D.janela_padrao)), 0)} com DECOMP médio ${n(ult(D.janela_padrao + "d"), 0)} nesses dias, prêmio de ${sn(ult(D.janela_padrao + "p"), 0)}. Clique numa etiqueta para usar aquele prêmio no simulador.</p>
      <div class="sim-h2col"><div><h3 class="pf-h3">Horas do vale no piso · de 8</h3><div id="g-hp-piso"></div><h3 class="pf-h3 mini">Cada um dos ${diasJ.length} dias da janela (${ddmm(J.inicio)} a ${ddmm(J.fim)}), cor = tipo de dia</h3><div id="g-tr-piso"></div></div>
        <div><h3 class="pf-h3">Desconto das outras horas · % do espaço</h3><div class="sim-padrao"><b>Padrão do simulador = ${sn(pad.valor * 100, 1)}%</b>, média de 12 meses (${rot(pad.de)}–${rot(pad.ate)}, meses com DECOMP acima do piso), um número para todos os dias${rt ? `<br><small>Por tipo de dia, só para leitura: ${TIPOS.map(t => `<span style="color:${COR_T[t]}">${CURTO_T[t]} ${sn(rt[t].valor * 100, 0)}%</span>`).join(" · ")}</small>` : ""}</div>
          <div id="g-hp-fora"></div><h3 class="pf-h3 mini">Cada um dos ${diasJ.length} dias da janela, cor = tipo de dia (vazado = DECOMP no piso)</h3><div id="g-tr-fora"></div></div></div>
      <p class="cartao-nota">Linhas: média dos ${HP.janela} dias anteriores a cada data, por tipo de dia (o último ponto é hoje); embaixo, cada dia da janela. As horas no piso são premissa do simulador; o desconto das outras horas aparece numa curva só (todas as horas fora da ponta e do piso; trecho ausente = janela com DECOMP no piso, espaço médio abaixo de R$ 20 ou ao menos um quarto dos dias no piso, em que o % não é comparável) e é só informativo: o simulador usa a média de 12 meses (tracejado), que acertou mais no backtest.</p>`;
    const i0 = iniPeriodo(PJ.datas, UI_SIM.per), xs = PJ.datas.slice(i0), sl = k => PJ[k].slice(i0);
    Q.grafico(hist.querySelector("#g-pj"), { xs, rotX: rotDia, rotDica: dataBr, h: 230, titulo: "Preço da ponta, médias móveis", larguraRot: 34, rotSempre: d => d.endsWith("-01"), y0: 0,
      series: [{ nome: "DECOMP", cor: "var(--ink-3)", v: sl("14d"), tracejado: true, larg: 1.2, fim: v => "DEC " + n(v, 0) }, { nome: "12 meses", cor: "var(--am)", v: xs.map(() => R12.valor), tracejado: true, larg: 1.6, fim: v => "12m " + n(v, 0) },
        ...JN.map(([k, nome, cor]) => ({ nome: k === String(D.janela_padrao) ? `${nome} · premissa` : nome, cor, v: sl(k), larg: k === String(D.janela_padrao) ? 2.4 : 1.3, fim: v => `${k}d ${n(v, 0)}` }))], casas: 0, fmtY: v => n(v, 0) });
    const corDia = r => COR_T[r[iT.tipo]] || "var(--ink-3)", jIni = d60.findIndex(naJan);
    Q.grafico(hist.querySelector("#g-tr-ponta"), { xs: d60.map(r => r[0]), rotX: (d, i) => i === 0 || i === d60.length - 1 || d.endsWith("-01") ? ddmm(d) : "", rotDica: d => `${dataBr(d)} ${diaSem(d)}`, h: 130, larguraRot: 30, y0: 0, mt: 14,
      antes: jIni > 0 ? ({ svg, S, x, bw, m, h }) => { const xx = x(jIni) - bw / 2; S(svg, "line", { x1: xx, x2: xx, y1: 2, y2: h - m.b, stroke: "var(--acc)", "stroke-dasharray": "3 3" }); S(svg, "text", { x: xx + 4, y: 10, class: "g-rev-t", style: "fill:var(--acc)" }, `janela de ${diasJ.length} dias →`); } : null,
      series: [{ nome: "Ponta média do dia", cor: "var(--s1)", tipo: "barra", v: d60.map(r => r[iT.ponta_media]), corDe: (v, i) => corDia(d60[i]), opacDe: i => naJan(d60[i]) ? 1 : 0.4, fmt: v => "R$ " + n(v, 0) },
        { nome: "DECOMP", cor: "var(--ink)", tipo: "degrau", v: d60.map(r => r[iT.decomp]), larg: 1.4 }], fmtY: v => n(v, 0), semLegenda: true });
    const porT = Object.fromEntries(["útil", "sábado", "domingo/feriado", "todos"].map(t => [t, new Map((HP.tipos[t] || []).map(r => [r[0], r]))]));
    const dhs = HP.tipos["útil"].map(r => r[0]), j0 = iniPeriodo(dhs, UI_SIM.per), xh = dhs.slice(j0);
    Q.grafico(hist.querySelector("#g-hp-piso"), { xs: xh, rotX: rotDia, rotDica: dataBr, h: 190, y0: 0, y1: 8, larguraRot: 34, rotSempre: d => d.endsWith("-01"),
      series: TIPOS.map(t => ({ nome: NOME_T[t], cor: COR_T[t], v: xh.map(d => { const r = porT[t].get(d); return r ? r[iC.horas_piso] : null; }), larg: t === "útil" ? 2 : 1.2, fim: true, fmt: v => n(v, 1) })), casas: 1, fmtY: v => n(v, 0) });
    const baixo = r => r && (r[iC.espaco] < 20 || (r[iC.frac_dias_piso] ?? 0) >= 0.25);
    Q.grafico(hist.querySelector("#g-hp-fora"), { xs: xh, rotX: rotDia, rotDica: dataBr, h: 190, larguraRot: 34, rotSempre: d => d.endsWith("-01"),
      series: [{ nome: "Todos os dias", cor: "var(--s1)", v: xh.map(d => { const r = porT.todos.get(d); return r && !baixo(r) ? r[iC.frac_fora] * 100 : null; }), larg: 2, fmt: v => sn(v, 0) + "%", fim: true },
        { nome: "Média de 12 meses (padrão)", cor: "var(--am)", v: xh.map(() => pad.valor * 100), tracejado: true, larg: 1.4, fmt: v => sn(v, 1) + "%" }], casas: 0, fmtY: v => sn(v, 0) + "%" });
    Q.grafico(hist.querySelector("#g-tr-piso"), { xs: diasJ.map(r => r[0]), rotX: (d, i) => i === 0 || i === diasJ.length - 1 ? ddmm(d) : "", rotDica: d => `${dataBr(d)} ${diaSem(d)}`, h: 110, y0: 0, y1: 8, larguraRot: 30, nt: 2,
      series: [{ nome: "Horas no piso", cor: "var(--s1)", tipo: "barra", v: diasJ.map(r => r[iT.horas_piso]), corDe: (v, i) => corDia(diasJ[i]), fmt: v => n(v, 0) + " h" }], fmtY: v => n(v, 0) });
    Q.grafico(hist.querySelector("#g-tr-fora"), { xs: diasJ.map(r => r[0]), rotX: (d, i) => i === 0 || i === diasJ.length - 1 ? ddmm(d) : "", rotDica: d => `${dataBr(d)} ${diaSem(d)}`, h: 110, larguraRot: 30, nt: 2, y0: -100, y1: 50,
      series: [{ nome: "Desconto", cor: "var(--s1)", v: diasJ.map(r => Math.max(-100, Math.min(50, r[iT.frac_fora] * 100))), opac: 0, fmt: v => sn(v, 0) + "%" }], refs: [{ v: 0 }], fmtY: v => sn(v, 0) + "%",
      depois: ({ svg, S, x, y }) => diasJ.forEach((r, i) => { const v = Math.max(-100, Math.min(50, r[iT.frac_fora] * 100)), noPiso = r[iT.espaco] < 20; S(svg, "circle", { cx: x(i), cy: y(v), r: 3.4, fill: noPiso ? "none" : corDia(r), stroke: corDia(r), "stroke-width": 1.2, opacity: noPiso ? 0.6 : 1 }); }) });
    hist.querySelectorAll("[data-ui]").forEach(b => b.onclick = () => { UI_SIM[b.dataset.ui] = b.dataset.v; desenharHist(); });
    hist.querySelectorAll("[data-chip]").forEach(b => b.onclick = () => { SIM.prem[T].premio_ponta = +b.dataset.chip; SIM.fix[T].ponta = null; desenharTopo(); desenharHist(); desenharMM(); });
  }

  // preço da ponta por mês e dispersão: clique num mês = o mês selecionado (destacado em cima) e as horas dele embaixo
  const pm = el.querySelector("#sim-pm");
  function desenharPM() {
    const T = UI_SIM.tpm, rows = D.ponta_mensal[T] || [], xs = rows.map(r => r.mes);
    if (!UI_SIM.pmMes || !xs.includes(UI_SIM.pmMes)) UI_SIM.pmMes = xs[xs.length - 1];
    const sel = UI_SIM.pmMes, rs = rows.find(r => r.mes === sel), parcial = sel === D.referencia[0].ultimo_dia.slice(0, 7), nh = (((D.ponta_horas || {})[sel] || {})[T] || []).length;
    pm.innerHTML = `<div class="cartao-cab"><h2>Preço da ponta por mês e dispersão</h2><div class="ctl">${segUI("tpm", TIPOS_SEG, T, "Tipo de dia")}</div></div>
      <div class="sim-h-cab"><h3 class="pf-h3">Preço médio da ponta (18h–21h) por mês</h3><span class="fraco">clique num mês para ver a dispersão abaixo e o detalhe</span></div><div id="g-pm"></div>
      <div class="sim-h-cab"><h3 class="pf-h3">Dispersão das horas de ponta · ${Q.u.rotLongo(sel)}${parcial ? " (parcial)" : ""} · ${NOME_T[T].toLowerCase()} · ${nh} horas</h3><span class="fraco">cada bolha = faixa de preço; tamanho = número de horas</span></div><div id="g-disp"></div>
      <p class="cartao-nota">${NOME_T[T]}. Em cima, a média das horas de 18h a 21h de cada mês, com a faixa do menor ao maior dia e o DECOMP médio. Embaixo, cada hora de ponta do mês selecionado: as bolhas juntam horas de preço parecido e as linhas marcam os percentis 10, 50 e 90 e o DECOMP médio. O mês corrente é parcial.${rs ? ` Em ${rot(sel)}: ponta média R$ ${n(rs.ponta, 0)}, prêmio ${sn(rs.premio, 0)}, hora mais cara ${n(rs.ponta_max_hora, 0)}.` : ""}</p>`;
    Q.grafico(pm.querySelector("#g-pm"), { xs, rotX: (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", rotDica: rot, h: 230, titulo: "Preço da ponta por mês", larguraRot: 30, y0: 0,
      sombras: [[sel, sel, "g-sel"]],
      series: [{ nome: "Menor a maior dia", cor: "var(--ponta)", tipo: "faixa", lo: rows.map(r => r.ponta_min_dia), hi: rows.map(r => r.ponta_max_dia), opac: 0.14 },
        { nome: "DECOMP médio", cor: "var(--ink-3)", v: rows.map(r => r.decomp), tracejado: true, larg: 1.4 }, { nome: "Média do mês", cor: "var(--ponta)", v: rows.map(r => r.ponta), pontos: true }], casas: 0, fmtY: v => n(v, 0),
      clique: m => { UI_SIM.pmMes = m; desenharPM(); const it = itemPontaMes(T, m); if (it) { Q.item(it); Q.abrirPainel(it.id); } } });
    dispersaoPonta(pm.querySelector("#g-disp"), sel, T);
    pm.querySelectorAll("[data-ui]").forEach(b => b.onclick = () => { UI_SIM[b.dataset.ui] = b.dataset.v; desenharPM(); });
  }

  // premissas mês a mês (recolhida, como no app): o que aconteceu por tipo de dia, com a premissa atual e a média de 12 meses no topo
  const mm = el.querySelector("#sim-mm");
  function desenharMM() {
    const R = Object.fromEntries(TIPOS.map(t => [t, Object.fromEntries((D.premissas_mensal[t] || []).map(r => [r.mes, r]))]));
    const xs = Object.keys(R["útil"]).sort(), parcial = xs[xs.length - 1] === D.referencia[0].ultimo_dia.slice(0, 7), c = D.calendario.find(x => x.mes === SIM.mes), M12 = D.media12;
    const atual = (t, k) => k === "ponta_media" ? precoEf(t, "ponta", SIM.dec, c.piso) : SIM.prem[t][k];
    const m12 = (t, k) => k === "frac_fora" ? D.ref_fora[t].valor : k === "ponta_media" ? Math.max(SIM.dec + M12[t].premio_ponta, c.piso) : M12[t][k];
    const cel = (k, v) => `<td class="num">${v == null ? "—" : k === "frac_fora" ? sn(v * 100, 0) + "%" : n(v, k === "horas_piso" ? 1 : 0)}</td>`;
    const lin = (rotulo, f, dec, cls) => `<tr${cls ? ` class="${cls}"` : ""}><td>${rotulo}</td><td class="num">${dec == null ? "—" : n(dec, 0)}</td>${["horas_piso", "frac_fora", "ponta_media"].map(k => TIPOS.map(t => cel(k, f(t, k))).join("")).join("")}</tr>`;
    mm.innerHTML = recolhidoR("risk-mm", "Premissas mês a mês: o que aconteceu", `<div class="tab-rola"><table class="tab"><thead><tr><th rowspan="2">Mês</th><th rowspan="2" class="num">DECOMP</th><th class="grupo" colspan="3">Horas do vale no piso</th><th class="grupo" colspan="3">Outras horas, % do espaço</th><th class="grupo" colspan="3">Ponta, R$/MWh</th></tr>
      <tr>${[0, 1, 2].map(() => TIPOS.map(t => `<th class="num">${CURTO_T[t]}</th>`).join("")).join("")}</tr></thead><tbody>
      ${lin("Simulador agora", atual, SIM.dec, "sim-tot")}${lin(`Média 12 meses (${rot(M12.de)}–${rot(M12.ate)})`, m12, SIM.dec, "sim-tot")}
      ${xs.slice().reverse().map(m => lin(`${rot(m)}${m === xs[xs.length - 1] && parcial ? ` <span class="fraco">parcial</span>` : ""}`, (t, k) => R[t][m] ? R[t][m][k] : null, R["útil"][m] && R["útil"][m].decomp)).join("")}</tbody></table></div>
      <p class="cartao-nota">Média dos dias de cada mês civil, por tipo de dia${parcial ? `; ${rot(xs[xs.length - 1])} é parcial, até ${dataBr(D.referencia[0].ultimo_dia)}` : ""}. No topo: a premissa no simulador agora e a média dos 12 meses encerrados (na ponta, o prêmio médio de 12 meses aplicado ao DECOMP de ${n(SIM.dec, 0)}). No backtest, a média de 12 meses acertou mais no desconto das outras horas (é o padrão) e na ponta a partir de 2 meses de antecedência; nas horas no piso e na ponta em 1 mês, a janela de 14 dias acertou mais.</p>`, "abrir");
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
    el.innerHTML = `<div class="resposta quatro enxuta">
        <div class="resp-it" ${Q.item(itemDesemp(metr[0]))}><span class="resp-rot">Erro médio no PLD do mês · 1 mês de antecedência</span><span class="resp-val">R$ ${n(metr[0].erro, 1)}</span><span class="resp-sub">contra ${n(metr[0].dec, 1)} supondo PLD = DECOMP · ${metr[0].meses} meses</span></div>
        <div class="resp-it" ${Q.item({ ...itemDesemp(metr[0]), id: "risk:desemp:dir" })}><span class="resp-rot">Direção certa · 1 mês</span><span class="resp-val">${pct(metr[0].dir)}</span><span class="resp-sub">desconto, neutro ou prêmio</span></div>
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
    el.querySelectorAll(".resposta.enxuta .resp-rot, .resposta.enxuta .resp-sub").forEach(x => { if (!x.dataset.dica) x.dataset.dica = x.textContent.trim(); });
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

/* ---------------- Histórico (tabelão): uma linha por semana operativa (RV), agrupada pelo mês do PMO, desde 2021. Para o
 * submercado de referência: DECOMP, DESSEM, desvio, mínimo e máximo diário, horas do vale no piso; os descolamentos de NE, N e S
 * contra o SE (DESSEM ou DECOMP); e, desde out/25, a contribuição de cada bloco. Mês mais recente no topo. ---------------- */
const UI_HT = { sub: "SE", per: "todo", desc: "dessem", ab: {}, modo: "matriz", var: "dlt" };
function linhasHist(sub) {
  const R = D.revisoes, N = D.dias_nivel, por = s => Object.fromEntries((N[s] || []).map(r => [r[0], r])), BL = Object.fromEntries((D.dias_blocos[sub] || []).map(r => [r.data, r]));
  const X = { SE: por("SE"), S: por("S"), NE: por("NE"), N: por("N") }, ref = X[sub], med = a => { const v = a.filter(z => z != null && isFinite(z)); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
  const soma = ds => { const rs = ds.map(d => ref[d]).filter(Boolean); if (!rs.length) return null;
    const ok = rs.map(r => r[0]), col = (s, k) => med(ok.map(d => X[s][d] ? X[s][d][k] : null)), bl = ok.map(d => BL[d]).filter(Boolean);
    return { dias: ok.length, dec: med(rs.map(r => r[2])), des: med(rs.map(r => r[1])), mn: Math.min(...rs.map(r => r[1])), mx: Math.max(...rs.map(r => r[1])), piso: med(rs.map(r => r[4])),
      dNE: { dessem: col("NE", 1) - col("SE", 1), decomp: col("NE", 2) - col("SE", 2) }, dN: { dessem: col("N", 1) - col("SE", 1), decomp: col("N", 2) - col("SE", 2) }, dS: { dessem: col("S", 1) - col("SE", 1), decomp: col("S", 2) - col("SE", 2) },
      vale: bl.length === ok.length ? med(bl.map(b => b.vale)) : null, ponta: bl.length === ok.length ? med(bl.map(b => b.ponta)) : null, demais: bl.length === ok.length ? med(bl.map(b => b.demais)) : null }; };
  const fim = (i) => { const a = new Date(R[i][0] + "T12:00:00Z"); const b = i + 1 < R.length ? new Date(R[i + 1][0] + "T12:00:00Z") : new Date(a.getTime() + 7 * 864e5); const L = []; for (let t = a.getTime(); t < b.getTime(); t += 864e5) L.push(new Date(t).toISOString().slice(0, 10)); return L; };
  const sem = R.map((r, i) => { const ds = fim(i); return { mes: r[2], rv: r[1], ini: r[0], fim: ds[ds.length - 1], ds, v: soma(ds) }; }).filter(w => w.v);
  const meses = [...new Set(sem.map(w => w.mes))].sort().reverse();
  const out = meses.map(m => { const ws = sem.filter(w => w.mes === m).sort((a, b) => (a.ini < b.ini ? 1 : -1)); return { mes: m, ws, v: soma(ws.flatMap(w => w.ds)), parcial: m === meses[0] }; });
  // por mês civil (para a matriz ano × mês): os dias de cada mês do calendário
  const civis = [...new Set(Object.keys(ref).map(d => d.slice(0, 7)))].sort();
  out.civil = Object.fromEntries(civis.map(m => [m, soma(Object.keys(ref).filter(d => d.startsWith(m)))]));
  return out;
}
function abaHistoricoPLD(el) {
  const COLS = [["dec", "DECOMP"], ["des", "DESSEM"], ["dlt", "Desvio"], ["mn", "Mín. dia"], ["mx", "Máx. dia"], ["piso", "Vale no piso"], ["dNE", "NE−SE"], ["dN", "N−SE"], ["dS", "S−SE"], ["vale", "Vale"], ["ponta", "Ponta"], ["demais", "Demais"]];
  const val = (v, k) => v == null ? null : k === "dlt" ? v.des - v.dec : k === "dNE" || k === "dN" || k === "dS" ? v[k][UI_HT.desc] : v[k];
  const fmt = (x, k) => x == null || !isFinite(x) ? "—" : k === "piso" ? n(x, 1) + " h" : ["dlt", "dNE", "dN", "dS", "vale", "ponta", "demais"].includes(k) ? sn(x, 1) : n(x, 1);
  const desenharMatriz = () => {
    const sub = UI_HT.sub, todos = linhasHist(sub), C = todos.civil, k = UI_HT.var, ks = Object.keys(C).sort(), ult = ks[ks.length - 1], anos = [...new Set(ks.map(m => +m.slice(0, 4)))].sort((a, b) => b - a);
    const nomeV = (COLS.find(c => c[0] === k) || ["", ""])[1], ehDif = ["dlt", "dNE", "dN", "dS", "vale", "ponta", "demais"].includes(k);
    const vs = ks.map(m => val(C[m], k)).filter(x => x != null && isFinite(x)), amax = Math.max(1, ...vs.map(Math.abs)), lo = Math.min(...vs), hi = Math.max(...vs);
    const fundo = x => x == null || !isFinite(x) ? "" : ehDif ? ` style="background:color-mix(in oklch, ${x < 0 ? "var(--s1)" : "var(--ruim)"} ${Math.round(Math.min(1, Math.abs(x) / amax) * 45)}%, transparent)"` : ` style="background:color-mix(in oklch, var(--ruim) ${Math.round(Math.max(0, Math.min(1, (x - lo) / ((hi - lo) || 1))) * 45)}%, transparent)"`;
    const f0 = x => x == null || !isFinite(x) ? "—" : ehDif ? sn(x, 0) : n(x, 0), anoMed = a => { const ms = ks.filter(m => m.startsWith(a + "-")); const xs = ms.map(m => val(C[m], k)).filter(x => x != null && isFinite(x)); if (!xs.length) return null; const w = ms.map(m => C[m] ? C[m].dias : 0); return ms.reduce((t, m, i) => t + (val(C[m], k) || 0) * w[i], 0) / w.reduce((t, x) => t + x, 0); };
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Histórico · ${esc(nomeV)} · ${SUBN[sub]}</h2><div class="ctl">${segUI2("modo", [["matriz", "Ano × mês"], ["semana", "Por semana"]], UI_HT.modo, "Visão")}<button type="button" class="btn mini" data-hcop>Copiar tabela</button></div></div>
      <div class="pf-ctl"><span class="rot-seg">Referência</span>${segUI2("sub", SUBS, sub, "Submercado")}${["dNE", "dN", "dS"].includes(k) ? `<span class="rot-seg">Descolamento</span>${segUI2("desc", [["dessem", "DESSEM"], ["decomp", "DECOMP"]], UI_HT.desc, "Descolamento")}` : ""}</div>
      <div class="pf-ctl"><span class="seg mini ht-vars" role="group" aria-label="Variável">${COLS.map(([kk, t]) => `<button type="button" data-hs="var" data-v="${kk}" aria-pressed="${kk === k}">${t}</button>`).join("")}</span></div>
      <div class="tab-rola livre"><table class="tab aperta htm"><thead><tr><th>Ano</th>${Q.u.MESC.map(m => `<th class="num">${m}</th>`).join("")}<th class="num">Ano</th></tr></thead>
        <tbody>${anos.map(a => `<tr><th scope="row">${a}${String(a) === ult.slice(0, 4) ? "*" : ""}</th>${Q.u.MESC.map((_, i) => { const m = `${a}-${String(i + 1).padStart(2, "0")}`, v = C[m], x = val(v, k);
          return `<td class="num"${fundo(x)} data-dica="${esc(`${rot(m)}: ${nomeV} ${x == null || !isFinite(x) ? "—" : (ehDif ? sn(x, 1) : n(x, 1))}${v ? ` · ${v.dias} dias · DECOMP ${n(v.dec, 1)} · DESSEM ${n(v.des, 1)}` : ""}`)}">${f0(x)}</td>`; }).join("")}<td class="num forte">${f0(anoMed(a))}</td></tr>`).join("")}</tbody></table></div>
      <p class="cartao-nota">${esc(nomeV)} de ${SUBN[sub]} por mês do calendário (média dos dias, sem casa decimal; o valor com uma casa fica na dica), um ano por linha, o mais recente em cima, para comparar o mesmo mês entre os anos. ${ehDif ? "Fundo: azul abaixo de zero, vermelho acima." : "Fundo: mais forte = maior."} Ano = média ponderada pelos dias. Contribuição dos blocos só desde ${rot((D.dias_blocos[sub] || [{}])[0].data || "")}. * Ano em curso.</p></div>`;
    el.querySelectorAll("[data-hs]").forEach(b => b.onclick = () => { UI_HT[b.dataset.hs] = b.dataset.v; desenhar(); });
    el.querySelector("[data-hcop]").onclick = () => Q.copiarTabela([["Ano", ...Q.u.MESC, "Ano"].join("\t"), ...anos.map(a => [a, ...Q.u.MESC.map((_, i) => { const x = val(C[`${a}-${String(i + 1).padStart(2, "0")}`], k); return x == null || !isFinite(x) ? "" : x.toFixed(1).replace(".", ","); }), (x => x == null ? "" : x.toFixed(1).replace(".", ","))(anoMed(a))].join("\t"))].join("\n"), `${nomeV} · ${SUBN[sub]}`);
  };
  const desenhar = () => {
    if (UI_HT.modo === "matriz") return desenharMatriz();
    const sub = UI_HT.sub, todos = linhasHist(sub), ult = todos[0] ? todos[0].mes : "";
    const M = UI_HT.per === "12m" ? todos.slice(0, 12) : UI_HT.per === "ano" ? todos.filter(m => m.mes.startsWith(ult.slice(0, 4))) : todos;
    const esc_ = Math.max(1, ...M.map(m => Math.abs(val(m.v, "dlt") || 0))), fundo = (x, k) => x == null || !["dlt", "dNE", "dN", "dS"].includes(k) ? "" : ` style="background:color-mix(in oklch, ${x < 0 ? "var(--s1)" : "var(--ruim)"} ${Math.round(Math.min(1, Math.abs(x) / esc_) * 32)}%, transparent)"`;
    const cel = (v, k) => { const x = val(v, k); return `<td class="num${k === "dlt" ? " forte" : ""}"${fundo(x, k)}>${fmt(x, k)}</td>`; };
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Histórico por semana operativa · ${SUBN[sub]}</h2><div class="ctl">${segUI2("modo", [["matriz", "Ano × mês"], ["semana", "Por semana"]], UI_HT.modo, "Visão")}<button type="button" class="btn mini" data-hcop>Copiar tabela</button></div></div>
      <div class="pf-ctl"><span class="rot-seg">Referência</span>${segUI2("sub", SUBS, sub, "Submercado")}${segUI2("per", [["12m", "12 meses"], ["ano", `No ano (${ult.slice(0, 4)})`], ["todo", "Todo o histórico"]], UI_HT.per, "Período")}<span class="rot-seg">Descolamento</span>${segUI2("desc", [["dessem", "DESSEM"], ["decomp", "DECOMP"]], UI_HT.desc, "Descolamento")}
        <button type="button" class="btn mini" data-habre>${Object.values(UI_HT.ab).some(Boolean) ? "Recolher todos" : "Abrir todos"}</button></div>
      <div class="tab-rola livre"><table class="tab aperta ht"><thead><tr><th rowspan="2">Mês · revisão</th><th class="num" rowspan="2">Dias</th><th class="grupo" colspan="6">${SUBN[sub]} · R$/MWh</th><th class="grupo" colspan="3">Descolamento (${UI_HT.desc === "dessem" ? "DESSEM" : "DECOMP"})</th><th class="grupo" colspan="3">Contribuição ao desvio</th></tr>
        <tr>${COLS.map(([, t]) => `<th class="num">${t}</th>`).join("")}</tr></thead>
      <tbody>${M.map(m => { const ab = !!UI_HT.ab[m.mes];
        return `<tr class="ht-mes"><th scope="row"><button type="button" class="hy-exp" data-hmes="${m.mes}" aria-expanded="${ab}">${ab ? "▾" : "▸"}</button>${rot(m.mes)}${m.parcial ? "*" : ""}</th><td class="num">${m.v.dias}</td>${COLS.map(([k]) => cel(m.v, k)).join("")}</tr>` +
          (ab ? m.ws.map(w => `<tr class="ht-sem"><th scope="row"><span class="hy-esp"></span>RV${w.rv} <span class="fraco">${ddmm(w.ini)}–${ddmm(w.fim)}</span></th><td class="num">${w.v.dias}</td>${COLS.map(([k]) => cel(w.v, k)).join("")}</tr>`).join("") : ""); }).join("")}</tbody></table></div>
      <p class="cartao-nota">Uma linha por mês do PMO (▸ abre as semanas operativas, de sábado a sexta, com a revisão do DECOMP). DECOMP e DESSEM: média dos dias; desvio = DESSEM − DECOMP; mínimo e máximo: o menor e o maior PLD médio diário; vale no piso: horas do vale (8h–15h) no piso por dia. Descolamento: o submercado menos o SE, no DESSEM (realizado) ou no DECOMP (semanal). Contribuição de cada bloco ao desvio: só desde ${rot((D.dias_blocos[sub] || [{}])[0].data || "")}. Fundo: azul abaixo, vermelho acima. * Mês em curso, até ${dataBr(ultimo(sub).data)}.</p></div>`;
    el.querySelectorAll("[data-hs]").forEach(b => b.onclick = () => { UI_HT[b.dataset.hs] = b.dataset.v; desenhar(); });
    el.querySelectorAll("[data-hmes]").forEach(b => b.onclick = () => { UI_HT.ab[b.dataset.hmes] = !UI_HT.ab[b.dataset.hmes]; desenhar(); });
    el.querySelector("[data-habre]").onclick = () => { const algum = Object.values(UI_HT.ab).some(Boolean); UI_HT.ab = {}; if (!algum) M.forEach(m => { UI_HT.ab[m.mes] = true; }); desenhar(); };
    el.querySelector("[data-hcop]").onclick = () => { const x1 = (x, k) => x == null || !isFinite(x) ? "" : (k === "piso" ? x.toFixed(1) : x.toFixed(1)).replace(".", ",");
      const L = [["Mês", "Revisão", "Início", "Fim", "Dias", ...COLS.map(c => c[1])].join("\t")];
      M.forEach(m => { L.push([rot(m.mes), "mês", "", "", m.v.dias, ...COLS.map(([k]) => x1(val(m.v, k), k))].join("\t")); if (UI_HT.ab[m.mes]) m.ws.forEach(w => L.push([rot(m.mes), "RV" + w.rv, dataBr(w.ini), dataBr(w.fim), w.v.dias, ...COLS.map(([k]) => x1(val(w.v, k), k))].join("\t"))); });
      Q.copiarTabela(L.join("\n"), `Histórico ${SUBN[sub]}`); };
  };
  desenhar();
}
const segUI2 = (k, ops, at, r) => `<span class="seg mini" role="group" aria-label="${esc(r)}">${ops.map(([v, t]) => `<button type="button" data-hs="${k}" data-v="${esc(v)}" aria-pressed="${String(v) === String(at)}">${t}</button>`).join("")}</span>`;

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
/* ---------------- detalhes dos Perfis (clique em qualquer gráfico abre no inspetor) ---------------- */
const abrirIt = it => { if (it) { Q.item(it); Q.abrirPainel(it.id); } };
const nomeSub = s => s === "SE" ? "SE/CO" : s;
const origemPerfis = arq => `<h4>De onde vem</h4><p>Risk Lab DESSEM do app (<code>${arq}</code>): perfis horários do deck do DESSEM — PLD, DECOMP vigente e as variáveis físicas (carga líquida, demanda, renováveis) — por submercado ou SIN.</p>`;
const mediaArr = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
// uma hora do dia ao longo do mês (dia a dia): o valor da hora em cada dia
function itemHoraMes(V, sub, mes, h) {
  const [, nomeV, un] = VARS.find(v => v[0] === V), M = ((D.perfis_dia[V] || {})[sub] || {})[mes], fv = fmtVar(un); if (!M) return null;
  const L = M.dias.map((d, i) => ({ d, t: M.tipos[i], v: M.v[i][h] })).filter(x => x.v != null); if (!L.length) return null;
  const med = mediaArr(L.map(x => x.v)), mx = L.reduce((a, x) => (x.v > a.v ? x : a)), mn = L.reduce((a, x) => (x.v < a.v ? x : a));
  return { id: `risk:pfh:${V}:${sub}:${mes}:${h}`, titulo: `${nomeV} às ${h}h · ${rot(mes)} · ${nomeSub(sub)}`, rota: "#risk/perfis", valor: `${fv(med)} <span class="stat-un">média das ${h}h no mês</span>`,
    chaves: [{ r: "Média", v: fv(med), forte: true }, { r: "Maior dia", v: fv(mx.v), d: `${ddmm(mx.d)} ${diaSem(mx.d)}` }, { r: "Menor dia", v: fv(mn.v), d: `${ddmm(mn.d)} ${diaSem(mn.d)}` },
      ...TIPOS.map(t => { const z = L.filter(x => x.t === t); return { r: NOME_T[t], v: z.length ? fv(mediaArr(z.map(x => x.v))) : "—", d: `${z.length} dias` }; })],
    resumo: `<p>${nomeV} às ${h}h em ${Q.u.rotLongo(mes)}: média de ${fv(med)} nos ${L.length} dias; o maior foi ${fv(mx.v)} (${dataBr(mx.d)}) e o menor ${fv(mn.v)} (${dataBr(mn.d)}).${VALE_H.includes(h) ? " Hora do vale (8h–15h)." : PONTA_H.includes(h) ? " Hora da ponta (18h–21h)." : ""}</p>`,
    grafico: el => Q.grafico(el, { xs: L.map(x => x.d), rotX: d => d.slice(8, 10), rotDica: d => `${dataBr(d)} ${diaSem(d)}`, h: 150, legTitulo: `${nomeV} às ${h}h em cada dia (cor = tipo de dia)`, y0: ehPreco(V) ? 0 : null,
      series: [{ nome: `${h}h`, cor: "var(--s1)", tipo: "barra", v: L.map(x => x.v), corDe: (v, i) => COR_T[L[i].t], fmt: fv }], refs: [{ v: med, nome: "média" }], fmtY: eixoVar(un) }),
    secoes: () => [{ titulo: "Cada dia", tabela: { colunas: ["Dia", "Tipo", nomeV], linhas: L.map(x => [`${ddmm(x.d)} ${diaSem(x.d)}`, x.t, { h: fv(x.v) }]), esq: [1] } }],
    origem: origemPerfis("perfis_dia.json") };
}
// um dia hora a hora (mapa de calor); no PLD, o detalhe completo do dia
function itemDiaVar(V, sub, mes, i) {
  const [, nomeV, un] = VARS.find(v => v[0] === V), M = ((D.perfis_dia[V] || {})[sub] || {})[mes], fv = fmtVar(un); if (!M) return null;
  const d = M.dias[i], vs = M.v[i];
  if (V === "pld" && sub !== "SIN") { const it = itemDia(sub, d); if (it) return it; }
  const med = mediaArr(vs), hMax = vs.reduce((a, v, h) => (v != null && v > vs[a] ? h : a), 0), hMin = vs.reduce((a, v, h) => (v != null && v < vs[a] ? h : a), 0);
  return { id: `risk:pfd:${V}:${sub}:${d}`, titulo: `${nomeV} · ${dataBr(d)} (${diaSem(d)}) · ${nomeSub(sub)}`, rota: "#risk/perfis", valor: `${fv(med)} <span class="stat-un">média do dia</span>`,
    chaves: [{ r: "Tipo de dia", v: M.tipos[i] || "—" }, { r: "Média do dia", v: fv(med), forte: true }, { r: "Hora mais alta", v: `${hMax}h`, d: fv(vs[hMax]) }, { r: "Hora mais baixa", v: `${hMin}h`, d: fv(vs[hMin]) },
      { r: "Vale 8h–15h", v: fv(mediaArr(VALE_H.map(h => vs[h]))) }, { r: "Ponta 18h–21h", v: fv(mediaArr(PONTA_H.map(h => vs[h]))) }],
    resumo: `<p>${nomeV} em ${dataBr(d)} (${M.tipos[i] || "dia"}): média de ${fv(med)}, mais alta às ${hMax}h (${fv(vs[hMax])}) e mais baixa às ${hMin}h (${fv(vs[hMin])}).</p>`,
    grafico: el => Q.grafico(el, { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 150, legTitulo: `${nomeV} hora a hora`, y0: ehPreco(V) ? 0 : null, sombras: SOMBRAS_H,
      series: [{ nome: nomeV, cor: "var(--s1)", tipo: "barra", v: vs, corDe: (v, h) => VALE_H.includes(h) ? "var(--vale)" : PONTA_H.includes(h) ? "var(--ponta)" : "var(--demais)", fmt: fv }], fmtY: eixoVar(un) }),
    secoes: () => [{ titulo: "Hora a hora", tabela: { colunas: ["Hora", nomeV, "Hora", nomeV], linhas: HORAS.slice(0, 12).map(h => [`${h}h`, { h: fv(vs[h]) }, `${h + 12}h`, { h: fv(vs[h + 12]) }]) } }],
    origem: origemPerfis("perfis_dia.json") };
}
// um mês do ano em todos os anos (perfil por mês do ano)
function itemMesAno(V, sub, k, anos) {
  const [, nomeV, un] = VARS.find(v => v[0] === V), dd = D.perfis[V][sub] || {}, mm = D.media_mes[V][sub] || {}, fv = fmtVar(un), ch = a => `${a}-${String(k).padStart(2, "0")}`;
  const L = anos.filter(a => dd[ch(a)]).map(a => ({ a, v: dd[ch(a)], m: mm[ch(a)] })); if (!L.length) return null;
  const ult = L[L.length - 1], nomeMes = Q.u.MESL[k - 1];
  return { id: `risk:pfm:${V}:${sub}:${k}`, titulo: `${nomeV} em ${nomeMes}, todos os anos · ${nomeSub(sub)}`, rota: "#risk/perfis", valor: `${fv(ult.m)} <span class="stat-un">média de ${nomeMes} de ${ult.a}</span>`,
    chaves: L.slice(-6).map(x => ({ r: String(x.a), v: fv(x.m), d: `ponta ${fv(mediaArr(PONTA_H.map(h => x.v[h])))} · vale ${fv(mediaArr(VALE_H.map(h => x.v[h])))}`, forte: x === ult })),
    resumo: `<p>${nomeV} em ${nomeMes}, ano a ano: média do mês de ${fv(L[0].m)} em ${L[0].a} e ${fv(ult.m)} em ${ult.a}. A linha de cada ano é a média dos dias do mês em cada hora.</p>`,
    grafico: el => Q.grafico(el, { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 170, legTitulo: `${nomeV} por hora, ${nomeMes} de cada ano`, sombras: SOMBRAS_H, y0: ehPreco(V) ? 0 : null,
      series: L.map(x => ({ nome: String(x.a), cor: corAno(x.a, anos), v: x.v, larg: x === ult ? 2.2 : 1.2, fmt: fv })), fmtY: eixoVar(un) }),
    secoes: () => [{ titulo: `${nomeMes} em cada ano`, tabela: { colunas: ["Ano", "Média do mês", "Vale 8h–15h", "Ponta 18h–21h"], linhas: L.slice().reverse().map(x => [String(x.a), { h: fv(x.m) }, { h: fv(mediaArr(VALE_H.map(h => x.v[h]))) }, { h: fv(mediaArr(PONTA_H.map(h => x.v[h]))) }]) } }],
    origem: origemPerfis("perfis.json e media_mes.json") };
}
// uma hora do dia em horas no piso (contagem por tipo de dia)
function itemHoraPiso(sub, mes, h) {
  const H = ((D.horas.mensal[sub] || {})[mes]) || {}, L = TIPOS.map(t => ({ t, a: H[t] && H[t][h] })).filter(x => x.a && x.a[0]); if (!L.length) return null;
  const pc = (a, k) => pct(a[k] / a[0]);
  return { id: `risk:pfp:${sub}:${mes}:${h}`, titulo: `${h}h em ${rot(mes)} · no piso, abaixo e acima do DECOMP · ${nomeSub(sub)}`, rota: "#risk/perfis", valor: `${pc(L[0].a, 1)} <span class="stat-un">no piso (${NOME_T[L[0].t].toLowerCase()})</span>`,
    chaves: L.map(x => ({ r: NOME_T[x.t], v: `${pc(x.a, 1)} no piso`, d: `abaixo ${pc(x.a, 2)} · acima ${pc(x.a, 3)} · ${x.a[0]} h` })),
    resumo: `<p>Às ${h}h de ${Q.u.rotLongo(mes)}: ${L.map(x => `${NOME_T[x.t].toLowerCase()} ${pc(x.a, 1)} das horas no piso (${x.a[1]} de ${x.a[0]})`).join("; ")}.</p>`,
    secoes: () => [{ titulo: "Contagem", tabela: { colunas: ["Tipo de dia", "Horas", "No piso", "Abaixo do DECOMP", "Acima do DECOMP"], linhas: L.map(x => [NOME_T[x.t], String(x.a[0]), { h: `${x.a[1]} (${pc(x.a, 1)})` }, { h: `${x.a[2]} (${pc(x.a, 2)})` }, { h: `${x.a[3]} (${pc(x.a, 3)})` }]) }, nota: "Horas = número de dias daquele tipo no mês (uma hora por dia)." }],
    origem: origemPerfis("horas.json") };
}
// um mês dos mecanismos do vale
function itemMec(r) {
  if (!r) return null; const folga = r.hid_nec != null && r.gh_min != null ? r.hid_nec - r.gh_min : null;
  return { id: `risk:mec:${r.mes}`, titulo: `Mecanismos do vale · ${rot(r.mes)} · SE/CO`, rota: "#risk/perfis", valor: `${n(r.piso_util, 1)} h <span class="stat-un">do vale no piso no dia útil</span>`,
    chaves: [{ r: "Hidráulica necessária", v: `${n(r.hid_nec, 1)} GW` }, { r: "Mínima revelada", v: r.gh_min == null ? "—" : `${n(r.gh_min, 1)} GW` }, { r: "Folga", v: folga == null ? "—" : `${sn(folga, 1)} GW`, forte: true }, { r: "Renovável cortada", v: `${n(r.corte, 1)} GW` },
      { r: "SE acoplado ao N", v: r.acopl == null ? "—" : pct(r.acopl), d: "dias úteis, vale" }, { r: "Valor da água de Belo Monte", v: r.bm_vagua == null ? "—" : `R$ ${n(r.bm_vagua, 1)}`, d: r.bm_ger != null ? `geração ${n(r.bm_ger, 1)} GW` : "" }],
    resumo: `<p>Em ${Q.u.rotLongo(r.mes)}, ${n(r.piso_util, 1)} das 8 horas do vale do dia útil ficaram no piso. ${folga == null ? "" : folga <= 0 ? "A hidráulica necessária ficou abaixo da mínima: o vale vai ao piso e sobra renovável cortada." : `Folga de ${n(folga, 1)} GW entre a hidráulica necessária e a mínima.`}${r.acopl != null ? ` O SE esteve acoplado ao Norte em ${pct(r.acopl)} dos dias úteis.` : ""}</p>`,
    origem: origemPerfis("mecanismos_se.json") };
}

function montarPerfis(el) {
  el.innerHTML = `<div class="cartao" id="pf-dia"></div>
    <div class="cartao" id="pf-saz"></div>
    <div class="cartao" id="pf-ind"></div>
    ${recolhidoR("pf-horas-r", "Horas no piso por hora e tipo de dia", `<div id="pf-horas"></div>`, "abrir")}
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
      <div class="pf-ctl">${segP("vd", VARS.map(v => [v[0], v[1]]), V, "Variável", true)}<label class="rot-seg">Mês <select class="campo sel-mes" data-pfmes aria-label="Mês">${ms.map(m => `<option value="${m}"${m === UI_PF.md ? " selected" : ""}>${rot(m)}${m === ultMes ? " (corrente)" : ""}</option>`).join("")}</select></label></div>
      ${UI_PF.sd === "SIN" && ehPreco(V) ? `<p class="fraco">PLD e DECOMP não têm SIN: mostrando o SE/CO.</p>` : ""}<div id="g-pfd"></div>
      <div class="pf-dias" role="group" aria-label="Destacar um dia">${M.dias.map((d, i) => `<button type="button" data-pf="dest" data-v="${i}" aria-pressed="${i === UI_PF.dest}" style="--c:${COR_T[M.tipos[i]] || "var(--ink-3)"}" data-dica="${dataBr(d)} ${diaSem(d)} · ${esc(M.tipos[i] || "")}">${d.slice(8, 10)}</button>`).join("")}${UI_PF.dest >= 0 ? `<button type="button" class="limpar" data-pflimpar>limpar</button>` : ""}</div>
      <p class="cartao-nota">Uma linha por dia, na cor do tipo de dia (útil, sábado, domingo/feriado); tracejado = média dos ${M.dias.length} dias. Clique num dia para destacá-lo, de novo para tirar. Faixas: vale 8h–15h e ponta 18h–21h.${UI_PF.md === ultMes ? ` Mês corrente até ${dataBr(D.referencia[0].ultimo_dia)}.` : ""} Últimos 6 meses disponíveis.</p>
      <h3 class="pf-h3 pf-sep">Mapa de calor: dia × hora · ${esc(nomeV)} · ${Q.u.rotLongo(UI_PF.md)}</h3><div id="pf-calor"></div>`;
    const dest = UI_PF.dest, fv = fmtVar(un);
    Q.grafico(box.querySelector("#g-pfd"), { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 300, mr: 52, titulo: `${nomeV} hora a hora`, sombras: SOMBRAS_H, y0: ehPreco(V) ? 0 : null,
      series: [...M.dias.map((d, i) => ({ nome: `${d.slice(8, 10)} ${diaSem(d)}`, cor: COR_T[M.tipos[i]] || "var(--ink-3)", v: M.v[i], larg: i === dest ? 2.6 : 1, opac: dest >= 0 ? (i === dest ? 1 : 0.16) : 0.5, semLegenda: i !== dest, fmt: fv, fim: i === dest ? d.slice(8, 10) : null })),
        { nome: "Média do mês", cor: "var(--ink)", v: C.hora, tracejado: true, larg: 2, fmt: fv, fim: "média" }], fmtY: eixoVar(un),
      clique: h => abrirIt(itemHoraMes(V, sub, UI_PF.md, h)) });
    ligar(box, desenharDia); desenharCalor(M, C, nomeV, un, V, sub);
    box.querySelector("[data-pfmes]").onchange = e => { UI_PF.md = e.target.value; UI_PF.dest = null; desenharDia(); };
    const lp = box.querySelector("[data-pflimpar]"); if (lp) lp.onclick = () => { UI_PF.dest = -1; desenharDia(); };
  }
  // mapa de calor: escala de um só tom do percentil 5 ao 95 do mês; à direita a média do dia, embaixo a média de cada hora
  function desenharCalor(M, C, nomeV, un, V, sub) {
    const box = el.querySelector("#pf-calor"), tt = v => Math.max(0, Math.min(1, (v - C.lo) / ((C.hi - C.lo) || 1))), txt = v => v == null ? "" : un === "MW" ? n(v / 1000, 1) : n(v, 0);
    const cel = (v, dica, med, at) => v == null ? `<td${med ? ' class="med"' : ""}></td>` : `<td style="--t:${(8 + 80 * tt(v)).toFixed(0)}%" class="${tt(v) > 0.6 ? "esc" : ""}${med ? " med" : ""}" data-dica="${esc(dica)}"${at || ""}>${txt(v)}</td>`;
    box.innerHTML = `<div class="tab-rola"><table class="calor"><thead><tr><th></th>${HORAS.map(h => `<th class="${VALE_H.includes(h) ? "vale" : PONTA_H.includes(h) ? "ponta" : ""}">${h}</th>`).join("")}<th class="med">média</th></tr></thead><tbody>
      ${M.dias.map((d, i) => `<tr class="${i === UI_PF.dest ? "dest" : ""}"><th style="color:${COR_T[M.tipos[i]] || "var(--ink-3)"}">${d.slice(8, 10)} ${diaSem(d)}</th>${HORAS.map(h => cel(M.v[i][h], `${dataBr(d)} ${diaSem(d)} · ${h}h: ${fmtVar(un)(M.v[i][h])}`, false, ` data-cd="${i}"`)).join("")}${cel(C.dia[i], `${dataBr(d)}: média do dia ${fmtVar(un)(C.dia[i])}`, true, ` data-cd="${i}"`)}</tr>`).join("")}
      <tr class="tot"><th>média</th>${HORAS.map(h => cel(C.hora[h], `Média do mês às ${h}h: ${fmtVar(un)(C.hora[h])}`, false, ` data-ch="${h}"`)).join("")}${cel(C.mes, `Média do mês: ${fmtVar(un)(C.mes)}`, true)}</tr></tbody></table></div>
      <p class="cartao-nota">${esc(nomeV)} · ${rot(UI_PF.md)}, ${un === "MW" ? "GW" : "R$/MWh"}. Cor de um só tom, do claro (≤ ${txt(C.lo)}) ao forte (≥ ${txt(C.hi)}): a escala vai do percentil 5 ao 95 do mês, para um pico isolado não apagar o resto. Cabeçalho: vale em azul, ponta em vermelho. O dia destacado acima aparece contornado. Clique numa célula para o dia hora a hora; na linha da média, para a hora ao longo do mês.</p>`;
    box.querySelector("table.calor").onclick = e => { const td = e.target.closest("td[data-cd], td[data-ch]"); if (!td) return; abrirIt(td.dataset.cd != null ? itemDiaVar(V, sub, UI_PF.md, +td.dataset.cd) : itemHoraMes(V, sub, UI_PF.md, +td.dataset.ch)); };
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
      <p class="cartao-nota">${UI_PF.visao === "mes" ? "Uma barra por ano com a média de todas as horas do mês" : "Uma linha por ano: a média dos dias do mês em cada hora"}; escala comum aos 12 painéis. ${rot(ultMes)} é parcial, até ${dataBr(D.referencia[0].ultimo_dia)}.${["demanda", "renov_com_mmgd"].includes(V) ? " Quebra em 29/04/2023: antes, a MMGD vinha descontada da demanda e não aparecia na renovável; compare só de 2024 em diante." : ""} Clique num mês para comparar os anos no detalhe.</p>`;
    box.querySelectorAll("[data-m]").forEach(g => { const k = +g.dataset.m, chave = a => `${a}-${String(k).padStart(2, "0")}`, abrir = () => abrirIt(itemMesAno(V, sub, k, anos));
      g.parentElement.querySelector("h3").onclick = abrir; g.parentElement.querySelector("h3").classList.add("clicavel");
      if (UI_PF.visao === "mes") Q.grafico(g, { xs: anos, rotX: a => String(a).slice(2), rotDica: a => `${Q.u.MESL[k - 1]} de ${a}${chave(a) === ultMes ? " (parcial)" : ""}`, h: 170, ml: 36, mr: 4, mt: 16, nt: 3, y0: z0, y1: z1, larguraRot: 18,
        series: [{ nome: "Média do mês", cor: "var(--s1)", tipo: "barra", v: anos.map(a => mm[chave(a)] ?? null), corDe: (v, i) => corAno(anos[i], anos), opacDe: i => chave(anos[i]) === ultMes ? 0.5 : 1, fmt: fmtVar(un) }], fmtY: eixoVar(un),
        depois: ({ svg, S, x, y, bw }) => anos.forEach((a, i) => { const v = mm[chave(a)]; if (v == null) return; S(svg, "text", { x: x(i), y: y(Math.max(v, 0)) - 3, "text-anchor": "middle", class: "g-val" }, un === "MW" ? n(v / 1000, 1) : n(v, 0));
          if (chave(a) === ultMes) S(svg, "rect", { x: x(i) - bw * 0.34, y: y(Math.max(v, 0)), width: bw * 0.68, height: Math.abs(y(v) - y(0)), class: "g-parcial" }); }), clique: abrir });
      else Q.grafico(g, { xs: HORAS, rotX: h => h % 6 === 0 ? `${h}h` : "", h: 170, ml: 36, mr: 4, nt: 3, y0, y1, sombras: SOMBRAS_H, larguraRot: 20,
        series: anos.filter(a => dd[chave(a)]).reverse().map(a => ({ nome: chave(a) === ultMes ? `${a} (parcial)` : String(a), cor: corAno(a, anos), v: dd[chave(a)], larg: a === anos[anos.length - 1] ? 2 : 1.2, semLegenda: true, naDica: true, fmt: fmtVar(un) })), fmtY: eixoVar(un), rotDica: h => `${Q.u.MESL[k - 1]} · ${h}h`, clique: abrir }); });
    ligar(box, desenharSaz);
  }
  // 3. indicadores por ano
  function desenharInd() {
    const box = el.querySelector("#pf-ind"), rs = D.indicadores[UI_PF.si][UI_PF.pi], ultAno = anos[anos.length - 1], G = v => v == null ? "—" : n(v / 1000, 1), P_ = v => v == null ? "—" : n(v, 1);
    box.innerHTML = `<div class="cartao-cab"><h2>Indicadores por ano · ${SUBS_FIS.find(s => s[0] === UI_PF.si)[1]}${UI_PF.si === "SIN" ? " (PLD do SE/CO)" : ""}</h2><div class="ctl">${segP("si", SUBS_FIS, UI_PF.si, "Submercado")}</div></div>
      <div class="pf-ctl">${segP("pi", [["ano", "Ano inteiro"], ["Q1", "Q1 jan–mar"], ["Q2", "Q2 abr–jun"], ["Q3", "Q3 jul–set"], ["Q4", "Q4 out–dez"]], UI_PF.pi, "Período")}</div>
      <div class="tab-rola livre"><table class="tab pf-ind"><thead><tr><th rowspan="2">Ano</th><th rowspan="2" class="num">Meses</th><th class="grupo" colspan="5">GW médios</th><th class="grupo" colspan="3">PLD, R$/MWh</th></tr>
        <tr><th class="num">Carga líq.<br>vale</th><th class="num">Carga líq.<br>ponta</th><th class="num">Rampa<br>12h→19h</th><th class="num">Demanda<br>s/ MMGD</th><th class="num">Renov. c/<br>MMGD vale</th><th class="num">Médio</th><th class="num">Ponta<br>18–21h</th><th class="num">Vale<br>8–15h</th></tr>
        <tr class="unid"><th></th><th></th>${[0, 1, 2, 3, 4].map(() => "<th class=\"num\">GW</th>").join("")}${[0, 1, 2].map(() => "<th class=\"num\">R$/MWh</th>").join("")}</tr></thead>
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
      <p class="cartao-nota">% das horas de cada hora do dia em que o PLD ficou ${nomeM}, por tipo de dia. Semana operativa de sábado a sexta; RV = revisão do DECOMP vigente na semana. Clique numa hora para a contagem por tipo de dia.</p>`;
    Q.grafico(box.querySelector("#g-pfh"), { xs: HORAS, rotX: h => `${h}h`, h: 230, y0: 0, y1: 100, sombras: SOMBRAS_H, larguraRot: 26,
      series: TIPOS.map(t => ({ nome: NOME_T[t], cor: COR_T[t], v: serie(H[UI_PF.mh] && H[UI_PF.mh][t]), pontos: true, fmt: v => n(v, 0) + "%" })), fmtY: v => n(v, 0) + "%", clique: h => abrirIt(itemHoraPiso(UI_PF.sh, UI_PF.mh, h)) });
    box.querySelectorAll("[data-s]").forEach(g => { const W = Ws[g.dataset.s];
      Q.grafico(g, { xs: HORAS, rotX: h => h % 6 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 150, ml: 34, mr: 4, nt: 2, y0: 0, y1: 100, sombras: SOMBRAS_H,
        series: TIPOS.map(t => ({ nome: NOME_T[t], cor: COR_T[t], v: serie(W[t]), larg: 1.6, semLegenda: true, fmt: v => n(v, 0) + "%" })), fmtY: v => n(v, 0) + "%" }); });
    ligar(box, desenharHoras);
  }
  // 5. mecanismos do vale (SE/CO): folga hidráulica e acoplamento ao Norte / Belo Monte
  function desenharMec() {
    const box = el.querySelector("#pf-mec"), MC = [...D.mecanismos_se].sort((a, b) => (a.mes < b.mes ? -1 : 1)).filter(r => r.mes >= "2024-07"), xs = MC.map(r => r.mes);
    const rM = (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", vmax = Math.max(400, ...MC.map(r => r.bm_vagua || 0));
    box.innerHTML = `<p class="fraco">Por que o vale vai ao piso: quando a hidráulica necessária encosta na mínima, ou quando o SE se acopla ao Norte na cheia de Belo Monte. Clique num mês para os números dele.</p>
      <div class="grade2"><div><h3 class="pf-h3">Folga hidráulica no vale do dia útil (SIN) · GW</h3><div id="g-folga"></div>
        <p class="cartao-nota">Necessária = demanda − renovável prevista − térmica mínima; mínima revelada = hidráulica do DESSEM nos dias com o vale todo no piso. Quando as linhas se encostam, o vale vai ao piso e sobra renovável cortada.</p></div>
      <div><h3 class="pf-h3">Acoplamento SE–Norte e Belo Monte</h3><div id="g-acopl"></div>
        <p class="cartao-nota">Barras: % dos dias úteis com o SE acoplado ao N no vale. Linha: valor da água de Belo Monte (100% = R$ ${n(vmax, 0)}), a partir de abr/2025. Na cheia do Xingu a água perde valor e, acoplado ao Norte, o vale do SE vai ao piso.</p></div></div>`;
    Q.grafico(box.querySelector("#g-folga"), { xs, rotX: rM, rotDica: rot, h: 240, y0: 0, larguraRot: 28, series: [{ nome: "Renovável cortada", cor: "var(--ink-4)", tipo: "barra", v: MC.map(r => r.corte) },
      { nome: "Necessária", cor: "var(--s1)", v: MC.map(r => r.hid_nec), pontos: true }, { nome: "Mínima revelada", cor: "var(--ruim)", v: MC.map(r => r.gh_min), pontos: true }], casas: 1, fmtY: v => n(v, 0), clique: m => abrirIt(itemMec(MC.find(r => r.mes === m))) });
    Q.grafico(box.querySelector("#g-acopl"), { xs, rotX: rM, rotDica: rot, h: 240, y0: 0, y1: 100, larguraRot: 28, mt: 16, depois: ({ svg, S, w, m }) => S(svg, "text", { x: w - m.r, y: 11, "text-anchor": "end", class: "g-rev-s", style: "fill:var(--ruim)" }, `valor da água: 100% = R$ ${n(vmax, 0)}`), series: [{ nome: "SE acoplado ao N (% dos úteis)", cor: "var(--s1)", tipo: "barra", v: MC.map(r => r.acopl == null ? null : 100 * r.acopl), opac: 0.5, fmt: v => n(v, 0) + "%" },
      { nome: "Valor da água de Belo Monte", cor: "var(--ruim)", v: MC.map(r => r.bm_vagua == null ? null : 100 * Math.max(0, r.bm_vagua) / vmax), pontos: true, fmt: v => `R$ ${n(v * vmax / 100, 0)}` }], fmtY: v => n(v, 0) + "%", clique: m => abrirIt(itemMec(MC.find(r => r.mes === m))) });
  }
  desenharDia(); desenharSaz(); desenharInd(); desenharHoras(); desenharMec();
}

// tabela dos últimos 12 meses: o desvio e, por bloco, a contribuição, o peso no desvio e as premissas realizadas
// (horas do vale no piso; preço médio e maior dia da ponta, de premissas_mensal, todos os dias, só SE)
function tab12(sub, ms12) {
  const PM = Object.fromEntries(((D.premissas_mensal || {}).todos || []).map(r => [r.mes, r])), temPM = sub === "SE";
  const peso = (b, r) => { const t = Math.abs(r.vale) + Math.abs(r.ponta) + Math.abs(r.demais); return t > 0.05 ? `<small>${n(100 * Math.abs(b) / t, 0)}%</small>` : ""; };
  const pm = (r, k, c) => temPM && PM[r.mes] && PM[r.mes][k] != null ? n(PM[r.mes][k], c) : "—";
  const PH = D.perfis ? ((D.perfis.pld || {})[sub] || {}) : null, med = a => a.reduce((x, y) => x + y, 0) / a.length;
  const preco = (r, hs) => { if (!PH) return `<span class="fraco">…</span>`; const v = PH[r.mes]; return v ? n(med(hs.map(h => v[h])), 0) : "—"; };
  const DEM = HORAS.filter(h => !VALE_H.includes(h) && !PONTA_H.includes(h));
  return `<div class="tab-rola livre"><table class="tab aperta t12"><thead><tr><th rowspan="2">Mês</th><th class="num" rowspan="2">DECOMP</th><th class="num" rowspan="2">DESSEM</th><th class="num" rowspan="2">Desvio</th>
      <th class="grupo" colspan="3">Vale 8h–15h</th><th class="grupo" colspan="3">Ponta 18h–21h</th><th class="grupo" colspan="2">Demais</th></tr>
      <tr><th class="num">Contrib.</th><th class="num" data-dica="preço médio das horas do vale no mês">Preço médio</th><th class="num" data-dica="horas do vale no piso por dia, de 8">Horas no piso</th><th class="num">Contrib.</th><th class="num" data-dica="preço médio das horas de ponta no mês">Preço médio</th><th class="num" data-dica="maior preço médio de ponta num dia do mês">Maior dia</th><th class="num">Contrib.</th><th class="num" data-dica="preço médio das demais horas no mês">Preço médio</th></tr></thead>
    <tbody>${ms12.slice().reverse().map(r => `<tr ${Q.item(itemMes(sub, r))}><td>${rot(r.mes)}${r.parcial ? ` <span class="fraco">parcial</span>` : ""}</td><td class="num">${n(r.decomp, 1)}</td><td class="num">${n(r.dessem, 1)}</td><td class="num forte">${sn(r.delta, 1)}</td>
      <td class="num">${sn(r.vale, 1)}${peso(r.vale, r)}</td><td class="num">${preco(r, VALE_H)}</td><td class="num">${pm(r, "horas_piso", 1)}</td>
      <td class="num">${sn(r.ponta, 1)}${peso(r.ponta, r)}</td><td class="num">${preco(r, PONTA_H)}</td><td class="num">${pm(r, "ponta_max_dia", 0)}</td>
      <td class="num">${sn(r.demais, 1)}${peso(r.demais, r)}</td><td class="num">${preco(r, DEM)}</td></tr>`).join("")}</tbody></table></div>
    <p class="cartao-nota">R$/MWh. Desvio = DESSEM − DECOMP vigente; Contrib. = quanto cada bloco soma ao desvio do mês e, embaixo, o peso dele no desvio (parte do total em módulo). Preço médio: média das horas do bloco no mês, todos os dias. Horas no piso: horas do vale no piso por dia (de 8); maior dia: o maior preço médio de ponta num dia do mês${temPM ? "" : " (só no SE/CO)"}. Clique num mês para o detalhe.</p>`;
}
/* "Por tipo de dia" (recolhida dentro do desvio por bloco, como no app): à esquerda a contribuição de cada faixa horária e
 * tipo de dia ao desvio médio (barras com eixo e valor); à direita as horas por dia abaixo do DECOMP, no piso e acima
 * (escala 0–12 h). Conta pronta do app (contribuicao.json). */
const UI_TD = { per: "3m" };
function htmlTipoDia(sub) {
  const CT = D.contribuicao && D.contribuicao[sub]; if (!CT) return `<p class="fraco">Sem dados.</p>`;
  const C = CT[UI_TD.per] || CT["3m"], ms = C.meses, ult = ultimo(sub).data.slice(0, 7);
  const pers = [["corrente", `Mês corrente (${rot(ult)})`], ["ultimo", "Último mês fechado"], ["3m", "Últimos 3 meses"], ["12m", "Últimos 12 meses"], ...Object.keys(CT).filter(k => k.startsWith("a")).map(k => [k, k.slice(1)])];
  const vals = C.linhas.map(r => r.contrib), lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), passo = (hi - lo) > 40 ? 20 : (hi - lo) > 16 ? 10 : 5;
  const a = Math.floor(lo / passo) * passo, b = Math.ceil(hi / passo) * passo || passo, X = v => (v - a) / (b - a) * 100, ticks = []; for (let t = a; t <= b + 1e-9; t += passo) ticks.push(t);
  const maxH = 12, H = v => v / maxH * 100, ticksH = [0, 2, 4, 6, 8, 10, 12];
  const linha = (r, i, corpo) => `<div class="td-lin${i > 0 && r.tipo !== C.linhas[i - 1].tipo ? " ini" : ""}"><span class="td-t">${i === 0 || r.tipo !== C.linhas[i - 1].tipo ? NOME_T[r.tipo].replace("Domingo/feriado", "Dom./feriado") : ""}</span><span class="td-f">${esc(r.faixa)}</span>${corpo}</div>`;
  const esq = C.linhas.map((r, i) => linha(r, i, `<span class="td-trilho" data-dica="${esc(`${NOME_T[r.tipo]} · ${r.faixa}: contribuição ${sn(r.contrib, 1)} R$/MWh; desvio médio da célula ${sn(r.medio, 1)}; ${n(r.dias, 0)} dias`)}">${ticks.map(t => `<i class="td-grade${t === 0 ? " zero" : ""}" style="left:${X(t)}%"></i>`).join("")}<b class="td-b" style="--c:${COR_T[r.tipo]};left:${Math.min(X(0), X(r.contrib))}%;width:${Math.abs(X(r.contrib) - X(0))}%"></b><em style="${r.contrib >= 0 ? `left:calc(${X(r.contrib)}% + 4px)` : `right:calc(${100 - X(r.contrib)}% + 4px)`}">${sn(r.contrib, 1)}</em></span>`)).join("");
  const dir = C.linhas.map((r, i) => linha(r, i, `<span class="td-trilho h" data-dica="${esc(`${NOME_T[r.tipo]} · ${r.faixa} (${r.nh} h por dia): abaixo do DECOMP ${n(r.abaixo, 1)} h/dia; no piso ${n(r.piso, 1)} h/dia; acima ${n(r.acima, 1)} h/dia`)}">${ticksH.map(t => `<i class="td-grade" style="left:${H(t)}%"></i>`).join("")}<b class="td-nh" style="width:${H(r.nh)}%"></b><b class="td-ab" style="--c:${COR_T[r.tipo]};width:${H(r.abaixo)}%"></b><b class="td-pi" style="--c:${COR_T[r.tipo]};width:${H(r.piso)}%"></b><b class="td-ac" style="--c:${COR_T[r.tipo]};width:${H(r.acima)}%"></b></span>`)).join("");
  const eixo = (ts, f, P) => `<div class="td-lin eixo"><span class="td-t"></span><span class="td-f"></span><span class="td-trilho eixo">${ts.map(t => `<i style="left:${P(t)}%">${f(t)}</i>`).join("")}</span></div>`;
  return `<div class="sim-h-cab"><h3 class="pf-h3">Desvio por faixa horária e tipo de dia · ${SUBN[sub]} · ${ms.length ? (ms.length === 1 ? Q.u.rotLongo(ms[0]) : `${rot(ms[0])} a ${rot(ms[ms.length - 1])}`) : "—"}</h3></div>
    <div class="pf-ctl"><span class="seg mini" role="group" aria-label="Período">${pers.map(([k, t]) => `<button type="button" data-td="${k}" aria-pressed="${k === UI_TD.per}">${t}</button>`).join("")}</span></div>
    <div class="td-grade2"><div><div class="td-tit"><span>Contribuição ao desvio médio, R$/MWh</span><b>total ${sn(C.total, 1)}</b></div>${esq}${eixo(ticks, t => n(t, 0), X)}</div>
      <div><div class="td-tit"><span>Horas por dia abaixo e acima do DECOMP</span></div>${dir}${eixo(ticksH, t => t + "h", H)}</div></div>
    <p class="cartao-nota"><span class="leg-t" style="--c:${COR_T["útil"]}">Dia útil</span> <span class="leg-t" style="--c:${COR_T["sábado"]}">Sábado</span> <span class="leg-t" style="--c:${COR_T["domingo/feriado"]}">Domingo/feriado</span> · À direita: barra cheia = horas abaixo do DECOMP, parte escura = no piso; barra vazada = horas acima do DECOMP; fundo = horas da faixa. Contribuição = desvio médio da célula × peso das suas horas no período; a soma das células dá o desvio médio do período. Feriado = dia de semana sem patamar pesado no deck.</p>`;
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
    .concat(SUBS.map(([s, nome]) => ({ titulo: `PLD diário · ${nome}`, sub: "nível e desvio do submercado", chaves: ["pld", "dessem", s, nome, nome === "SE" ? "sudeste" : nome === "NE" ? "nordeste" : nome === "N" ? "norte" : "sul"], acao: () => { Q.selecionar("risk:nivel", { sub: s }, "azul"); Q.ir("#risk/hoje"); } })));
}

Q.registrar({
  id: "risk", codigo: "risk", tecla: 2, nome: "PLD diário", icone: "risk", sinonimos: ["dessem", "pld", "decomp", "simulador"],
  pergunta: "Onde está o PLD do dia contra o DECOMP, e o que esperar do mês?",
  carregar: () => Promise.all(K.map(k => Q.json(`risk_lab_dessem/${k}.json`).then(v => { D[k] = v; }))).then(() => { if (!window.ContaSimulador) throw new Error("Falta a conta do app: simulador_conta.js."); }),
  frescor: () => { const E = D.estado, vale = E.vale ? `${E.vale[0]}h–${E.vale[1]}h` : "8h–15h", ponta = E.ponta ? `${E.ponta[0]}h–${E.ponta[1]}h` : "18h–21h";
    return `<span class="fr-lbl">Último deck</span>${frHtml()}<span class="fr-lbl">rodada</span>${Q.frescor(E.gerado_em, 7, "Rodada").html}${Q.premissas({ id: "risk", funcao: "PLD diário", itens: [
      { r: "CCEE publicou até", v: dataBr(E.ultimo_publicado), d: "último dia com PLD horário oficial" },
      ...(E.calculados ? [{ r: "Calculado do deck", v: `${ddmm(E.calculados[0])} a ${ddmm(E.calculados[1])}`, d: "dias ainda sem publicação, a partir do deck do DESSEM" }] : []),
      { r: "Modelo", v: esc(E.modelo), d: "versão do simulador" }, { r: "Vale", v: vale, d: "horas do vale" }, { r: "Ponta", v: ponta, d: "horas da ponta" }],
      origem: "<p>Risk Lab DESSEM do app: <code>estado.json</code> e <code>referencia.json</code>.</p>" })}`; },
  abas: [{ id: "hoje", nome: "Hoje e mês", montar: abaHoje, chaves: ["nivel", "desvio"] }, { id: "simulador", nome: "Simulador", montar: abaSimulador, chaves: ["simular", "previsao"] }, { id: "perfis", nome: "Perfis", montar: abaPerfis, chaves: ["perfil", "calor", "sazonalidade", "indicadores", "piso", "mecanismos", "carga"] }, { id: "desempenho", nome: "Desempenho", montar: abaDesempenho, chaves: ["backtest", "erro"] }, { id: "historico", nome: "Histórico", montar: abaHistoricoPLD, chaves: ["tabelao", "semana", "revisao", "descolamento", "historico"] },
    { id: "metodologia", nome: "Metodologia", montar: el => Q.documento(el, { arquivo: "metodologia/risk_lab_dessem.html" }), chaves: ["metodologia", "passo a passo", "glossario"] }],
  widgets, alertas, comandos,
});
})();
