/* Acerto dos modelos em qualquer período, calculado na página a partir de DADOS.aval (pagina.py).
   Carregar depois de comum.js.

   Período de N dias = previsões cujo horizonte TERMINOU nos últimos N dias com MERGE (a chuva que caiu e já pode
   ser conferida). Em cada período entram os modelos com previsão em ≥ 95% dos pares rodada × bacia; a comparação
   usa só os pares em que todos existem. Erro = |prevista − MERGE| da chuva acumulada na janela, média das bacias.
   Intervalos de 90% por reamostragem de rodadas inteiras. Fora da amostra; escolher o melhor é dentro da amostra. */
const A = D.aval;
const PERIODOS = [[1, "Último dia"], [7, "7 dias"], [15, "15 dias"], [30, "30 dias"], [60, "60 dias"], [365, "12 meses"]];
const ULT_OBS = Object.keys(A.obs).sort().at(-1);
const MEDIAS = ["ECENS_media", "GEFS_media", "AIFSENS_media", "AIGEFS_media"];
const N_BOOT = 300;
const MIN_RODADAS_IC = 5;

/** climatologia (mm) acumulada nos dias-alvo da janela; null se a bacia não tem histórico (Teles Pires) */
const diaDoAno = s => { const d = new Date(s + "T00:00:00Z"); return Math.round((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1; };
function climJanela(r, [a, b], bi) {
  let s = 0;
  for (let k = a; k <= b; k++) { const v = A.clim[diaDoAno(somaDias(r, k)) - 1]?.[bi]; if (v == null) return null; s += v; }
  return s;
}

function obsJanela(r, [a, b], bi) {
  let s = 0;
  for (let k = a; k <= b; k++) { const v = A.obs[somaDias(r, k)]?.[bi]; if (v == null) return null; s += v; }
  return s;
}

/** amostra de um período: rodadas, modelos incluídos e erro de cada um por par (rodada, bacia) comum */
function amostra(jan, nDias, baciasIdx, comClim = false) {
  const [a, b] = A.janelas[jan], ini = somaDias(ULT_OBS, -nDias + 1);
  const rods = A.rodadas.map((r, i) => [r, i]).filter(([r]) => { const fim = somaDias(r, b); return fim >= ini && fim <= ULT_OBS; });
  const P = A.prev[jan], nb = A.bacias.length, val = {};
  const cobertura = p => { let ok = 0; for (const [, i] of rods) for (const bi of baciasIdx) if (P[p][i * nb + bi] != null) ok++; return ok / (rods.length * baciasIdx.length || 1); };
  const modelos = Object.keys(P).filter(p => cobertura(p) >= 0.95);
  const meds = MEDIAS.filter(m => modelos.includes(m));
  const pares = [];
  for (const [r, i] of rods) for (const bi of baciasIdx) {
    const o = obsJanela(r, [a, b], bi); if (o == null) continue;
    const v = {}; let ok = true;
    for (const p of modelos) { v[p] = P[p][i * nb + bi]; if (v[p] == null) ok = false; }
    const ontem = A.obs[somaDias(r, -1)]?.[bi];  // MERGE de D−1: o último disponível no morning call de D
    if (!ok || ontem == null) continue;  // sem o MERGE de ontem (lacuna, F010) a persistência não existe: par fora para todos
    const clim = comClim ? climJanela(r, [a, b], bi) : null;
    if (comClim && clim == null) continue;  // horizonte longo: só bacias com climatologia
    if (comClim) v.climatologia = clim;
    if (meds.length >= 2) v.consenso = meds.reduce((s, m) => s + v[m], 0) / meds.length;
    v.persistencia = ontem * (b - a + 1);
    v.chuva_zero = 0;
    pares.push({ r, bi, o, v });
  }
  const produtos = [...modelos, ...(meds.length >= 2 ? ["consenso"] : []), ...(comClim ? ["climatologia"] : []), "persistencia", "chuva_zero"].filter(p => pares.every(x => x.v[p] != null));
  return { jan, nDias, modelos, produtos, pares, rodadas: [...new Set(pares.map(x => x.r))], ini, consenso: meds };
}

/** soma e contagem do erro absoluto por rodada, para cada produto */
function porRodada(am) {
  const m = {};
  for (const x of am.pares) for (const p of am.produtos) { const k = (m[p] ??= {}); const s = (k[x.r] ??= [0, 0, 0]); s[0] += Math.abs(x.v[p] - x.o); s[1] += x.v[p] - x.o; s[2]++; }
  return m;
}
let semente = 1; const aleat = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

/** erro, viés e IC 90% de cada produto; e, para cada um, se empata com o melhor modelo (diferença pareada com IC cruzando 0) */
function resumo(am) {
  const pr = porRodada(am), R = am.rodadas, out = {};
  if (!R.length) return out;
  semente = 1;
  const amostras = Array.from({ length: N_BOOT }, () => R.map(() => Math.floor(aleat() * R.length)));  // índices de rodadas
  const E = {}, C = {};  // erro absoluto somado e contagem por rodada (vetores alinhados a R)
  for (const p of am.produtos) { E[p] = R.map(r => pr[p][r][0]); C[p] = R.map(r => pr[p][r][2]); }
  for (const p of am.produtos) {
    const t = R.reduce((s, r) => [s[0] + pr[p][r][0], s[1] + pr[p][r][1], s[2] + pr[p][r][2]], [0, 0, 0]);
    const bs = amostras.map(a => { let e = 0, c = 0; for (const j of a) { e += E[p][j]; c += C[p][j]; } return e / c; }).sort((x, y) => x - y);
    const ok = R.length >= MIN_RODADAS_IC;  // com poucas rodadas não há o que reamostrar: sem intervalo
    out[p] = { eam: t[0] / t[2], vies: t[1] / t[2], ic5: ok ? bs[Math.floor(0.05 * N_BOOT)] : null, ic95: ok ? bs[Math.floor(0.95 * N_BOOT)] : null, n: t[2] };
  }
  const modelos = am.produtos.filter(p => D.produtos[p] || p === "consenso");
  if (!modelos.length) return out;  // nenhum modelo cobre o período nesta janela
  const melhor = modelos.reduce((a, b) => (out[a].eam <= out[b].eam ? a : b));
  for (const p of modelos) {
    if (p === melhor) { out[p].melhor = true; continue; }
    if (R.length < MIN_RODADAS_IC) { out[p].dif = out[p].eam - out[melhor].eam; continue; }
    const d = R.map((_, j) => E[p][j] / C[p][j] - E[melhor][j] / C[melhor][j]);
    const bs = amostras.map(a => { let s = 0; for (const j of a) s += d[j]; return s / a.length; }).sort((x, y) => x - y);
    out[p].dif = d.reduce((s, x) => s + x, 0) / d.length; out[p].dif5 = bs[Math.floor(0.05 * N_BOOT)]; out[p].dif95 = bs[Math.floor(0.95 * N_BOOT)];
    out[p].empata = out[p].dif5 <= 0;
  }
  return out;
}

/** erro médio (bacias acompanhadas ou seleção) por dia final da janela, para o placar */
function placar(jan, nDias, baciasIdx) {
  const am = amostra(jan, nDias, baciasIdx), pr = {}, obs = {};
  for (const x of am.pares) {
    const fim = somaDias(x.r, A.janelas[jan][1]);
    (obs[fim] ??= []).push(x.o);
    for (const p of am.produtos) { const s = ((pr[p] ??= {})[fim] ??= [0, 0]); s[0] += Math.abs(x.v[p] - x.o); s[1]++; }
  }
  const dias = Object.keys(obs).sort();
  return { am, dias, obs: Object.fromEntries(dias.map(d => [d, obs[d].reduce((a, b) => a + b, 0) / obs[d].length])),
    err: Object.fromEntries(am.produtos.map(p => [p, Object.fromEntries(dias.map(d => [d, pr[p][d] ? pr[p][d][0] / pr[p][d][1] : null]))])) };
}
const indicesBacias = regiao => A.bacias.map((id, i) => [id, i]).filter(([id]) => !regiao || D.regioes[regiao].includes(id)).map(([, i]) => i);

/** viés médio (mm) de um produto em cada bacia da amostra, do maior para o menor */
function viesPorBacia(am, p) {
  const m = {};
  for (const x of am.pares) { const s = (m[x.bi] ??= [0, 0]); s[0] += x.v[p] - x.o; s[1]++; }
  return Object.entries(m).map(([bi, [s, c]]) => [A.bacias[+bi], s / c]).sort((a, b) => b[1] - a[1]);
}

/** acerto do sinal da anomalia: o modelo previu acima (abaixo) da climatologia e choveu acima (abaixo)?
    Pares em que a chuva ficou a menos de 10% da climatologia ("normal") são ignorados. Exige amostra com climatologia. */
function acertoSinal(am, p) {
  let ac = 0, n = 0;
  for (const x of am.pares) {
    const c = x.v.climatologia, ao = x.o - c, ap = x.v[p] - c;
    if (Math.abs(ao) < 0.1 * c || ap === 0) continue;
    n++; if (Math.sign(ao) === Math.sign(ap)) ac++;
  }
  return n ? { pct: ac / n, n } : null;
}

/** erro médio por rodada (bacias selecionadas) de cada modelo, para a evolução no tempo; cada modelo com as suas rodadas */
function errosPorRodada(jan, baciasIdx) {
  const [a, b] = A.janelas[jan], P = A.prev[jan], nb = A.bacias.length, out = {};
  for (const [i, r] of A.rodadas.entries()) {
    if (somaDias(r, b) > ULT_OBS) continue;
    const obs = baciasIdx.map(bi => obsJanela(r, [a, b], bi));
    for (const p of Object.keys(P)) {
      let s = 0, c = 0;
      baciasIdx.forEach((bi, k) => { const v = P[p][i * nb + bi]; if (v != null && obs[k] != null) { s += Math.abs(v - obs[k]); c++; } });
      if (c >= baciasIdx.length * 0.9) (out[p] ??= {})[r] = s / c;
    }
  }
  return out;
}
