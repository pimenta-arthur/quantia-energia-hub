/* gerado por ferramentas/copiar_chuva.py a partir de web/chuva do chuva-afluencia-analytics: não editar à mão */
window.CHU_PAGINAS = {};
window.CHU_PAGINAS["chuva"] = function (el) {
  el.innerHTML = "\n  \n\n  <div class=\"meta\" id=\"meta\"></div>\n\n  <section aria-labelledby=\"s-mapas\">\n    <h2 id=\"s-mapas\">Chuva por P\u00eantada nas Bacias</h2>\n    <div class=\"filtros\">\n      <label>Modelo <select id=\"m-ref\"></select></label>\n      <label>Comparar com <select id=\"m-comp\"></select></label>\n      <div class=\"abas\" id=\"m-modo\" role=\"group\" aria-label=\"Varia\u00e7\u00e3o ou prevista\">\n        <button type=\"button\" data-v=\"var\" aria-pressed=\"true\">Varia\u00e7\u00e3o</button>\n        <button type=\"button\" data-v=\"prev\">Prevista</button>\n      </div>\n      <div class=\"abas\" id=\"m-grade\" role=\"group\" aria-label=\"Modelos nos mapas\">\n        <button type=\"button\" data-v=\"um\" aria-pressed=\"true\">S\u00f3 o selecionado</button>\n        <button type=\"button\" data-v=\"tres\">3 modelos</button>\n      </div>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"barra-abas\"><div class=\"ttl\" id=\"tt-mapas\"></div><div class=\"escala\" id=\"escala\"></div></div>\n      <div class=\"mapas\" id=\"mapas\"></div>\n      <p class=\"leg\" id=\"leg-mapas\"></p>\n      <details class=\"tabela-mod\">\n        <summary>Ver todos os modelos (tabela)</summary>\n        <div class=\"abas\" id=\"m-tab-pen\" role=\"group\" aria-label=\"Recorte da tabela\" style=\"margin:6px 0\">\n          <button type=\"button\" data-v=\"t\" aria-pressed=\"true\">Total (P1 a P3)</button>\n          <button type=\"button\" data-v=\"0\">Penta 1</button>\n          <button type=\"button\" data-v=\"1\">Penta 2</button>\n          <button type=\"button\" data-v=\"2\">Penta 3</button>\n        </div>\n        <div class=\"rolagem\"><table id=\"tab-mod\" class=\"compacta\"></table></div>\n        <p class=\"leg\">Total = acumulado da Penta 1 ao fim da Penta 3 de cada modelo; ou uma p\u00eantada s\u00f3, pelos bot\u00f5es (at\u00e9 D+13, D+14 ou D+15, conforme o horizonte e, na varia\u00e7\u00e3o, a rodada comparada), em mm; varia\u00e7\u00e3o ou prevista, como nos mapas. Escala pr\u00f3pria (percentil 95).</p>\n      </details>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-mod\">\n    <h2 id=\"s-mod\">Chuva Prevista por Bacia em Todos os Modelos</h2>\n    <div class=\"filtros\">\n      <label>Comparar com <select id=\"d-comp\"></select></label>\n      <div class=\"abas\" id=\"d-jan\" role=\"group\" aria-label=\"P\u00eantada\">\n        <button type=\"button\" data-v=\"0\" aria-pressed=\"true\">Penta 1 \u00b7 D+1 a D+5</button>\n        <button type=\"button\" data-v=\"1\">Penta 2 \u00b7 D+6 a D+10</button>\n      </div>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\" id=\"tt-mod\"></div>\n      <div class=\"disp\">\n        <svg id=\"g-mod\" role=\"img\" aria-label=\"Chuva prevista por bacia em todos os modelos\"></svg>\n        <div class=\"lista-mod\" id=\"lista-mod\" role=\"group\" aria-label=\"Modelo em destaque\"></div>\n      </div>\n    <div class=\"legenda-mini\">\n        <span><i style=\"background:var(--cor-destaque);border-radius:50%;width:11px;height:11px\"></i>Modelo selecionado, hoje</span>\n        <span><i style=\"background:var(--cor-destaque);border-radius:50%;width:7px;height:7px;opacity:.85\"></i>Rodada de compara\u00e7\u00e3o (ligada por linha \u00e0 de hoje)</span>\n        <span><i style=\"background:var(--ink-3);border-radius:50%;width:9px;height:9px\"></i>Demais modelos, hoje</span>\n        <span><i style=\"background:var(--vazio);height:8px;width:18px\"></i>Faixa entre os modelos</span>\n      </div>\n      <p class=\"leg\">Chuva acumulada na p\u00eantada (mm; dia de 09h a 09h). Clique num modelo na lista para destac\u00e1-lo (assume a cor do modelo). A linha vai de onde a previs\u00e3o estava na rodada de compara\u00e7\u00e3o (bolinha menor) at\u00e9 hoje (bolinha maior); sem linha, mudou menos de 1 mm. \u0394 = destaque hoje menos a compara\u00e7\u00e3o,\n        nos mesmos dias; \u25b2 \u25bc = quantos modelos subiram e quantos desceram mais de 1 mm. Passe o mouse para ver cada modelo.</p>\n    </div>\n  </section>\n\n  <p class=\"confianca\" id=\"confianca\"></p>\n\n  <section aria-labelledby=\"s-acu\">\n    <h2 id=\"s-acu\">Chuva Acumulada contra a Climatologia</h2>\n    <div class=\"filtros\">\n      <label>Modelo <select id=\"a-ref\"></select></label>\n      <div class=\"abas\" id=\"a-per\" role=\"group\" aria-label=\"Per\u00edodo acumulado\">\n        <button type=\"button\" data-v=\"anterior\">M\u00eas anterior</button>\n        <button type=\"button\" data-v=\"mes\" aria-pressed=\"true\">M\u00eas atual</button>\n        <button type=\"button\" data-v=\"2\">2 meses</button>\n        <button type=\"button\" data-v=\"3\">3 meses</button>\n        <button type=\"button\" data-v=\"6\">6 meses</button>\n      </div>\n      <div class=\"abas\" id=\"a-emenda\" role=\"group\" aria-label=\"Emenda com o longo prazo\">\n        <button type=\"button\" data-v=\"nao\" aria-pressed=\"true\">Sem emenda</button>\n        <button type=\"button\" data-v=\"sim\">Emendar com o longo prazo da mesma fam\u00edlia</button>\n      </div>\n    </div>\n    <div class=\"legenda-mini\">\n      <span><i class=\"l\" style=\"border-color:var(--ink)\"></i>Realizada (MERGE)</span>\n      <span><i class=\"t\" style=\"border-color:var(--accent)\"></i>Prevista, modelo selecionado</span>\n      <span><i class=\"t2\"></i>Emenda (longo prazo da mesma fam\u00edlia)</span>\n      <span><i class=\"t\" style=\"border-color:var(--ink-3)\"></i>Climatologia acumulada</span>\n    </div>\n    <p class=\"sub\" id=\"sub-acu\"></p>\n    <div id=\"acum\"></div>\n    <p class=\"leg\">Acumulado desde o in\u00edcio do per\u00edodo: realizada at\u00e9 o \u00faltimo MERGE;\n      o dia de hoje vem da rodada de ontem (o MERGE de hoje sai \u00e0 tarde); depois, a rodada de hoje. % = acumulado \u00f7 climatologia (m\u00e9dia 2000\u20132024) no mesmo\n      intervalo (no m\u00eas atual: at\u00e9 o fim do m\u00eas, marcado no eixo, e at\u00e9 o fim da previs\u00e3o). Mesma escala em todos os pain\u00e9is. Teles Pires sem a linha de climatologia (n\u00e3o h\u00e1 hist\u00f3rico dele).</p>\n  </section>\n\n  <section aria-labelledby=\"s-sem\">\n    <h2 id=\"s-sem\">Pr\u00f3ximas Semanas: ECMWF 45 Dias</h2>\n    <div class=\"filtros\">\n      <div class=\"abas\" id=\"s-modo\" role=\"group\" aria-label=\"Varia\u00e7\u00e3o ou previs\u00e3o\">\n        <button type=\"button\" data-v=\"var\" aria-pressed=\"true\">Varia\u00e7\u00e3o</button>\n        <button type=\"button\" data-v=\"prev\">Previs\u00e3o</button>\n      </div>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\" id=\"tt-sem\"></div>\n      <div class=\"rolagem\"><table id=\"tab-sem\" class=\"compacta\"></table></div>\n      <p class=\"leg\" id=\"leg-sem\"></p>\n    </div>\n  </section>\n\n  <div class=\"aviso\">\n    <span>Previs\u00f5es da Tempo OK, rodada 00Z (chegam at\u00e9 ~05h30; o ECMWF 45 dias, por volta das 09h30). Realizada: MERGE (CPTEC/INPE),\n      preliminar nos \u00faltimos ~3 dias. P\u00eantadas contadas a partir de amanh\u00e3 (Penta 1 = D+1 a D+5), provis\u00f3rias at\u00e9 a defini\u00e7\u00e3o da p\u00eantada da mesa.\n      Detalhe em <a href=\"#chu/modelos\">Acerto dos modelos</a> e <a href=\"#chu/metodologia\">Metodologia</a>.</span>\n  </div>\n";
/* Padrão visual Quant Energia · v1.1 · 2026-10 · graficos.js
   Funções pequenas para gráficos em SVG e textos em pt-BR, sem biblioteca. Regras de uso em GUIA.md.
   Carregar antes do script da página: <script src="../padrao/graficos.js"></script>
   A página precisa de <div class="dica" id="dica" hidden></div> para os tooltips (dicaEm). */

const NS_SVG = "http://www.w3.org/2000/svg";
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// ---------- textos ----------
/** "2026-10" → "out/26" */
const rot = p => `${MES[+p.slice(5, 7) - 1]}/${p.slice(2, 4)}`;
/** "2026-10" → "outubro de 2026" */
const rotLongo = p => `${MESL[+p.slice(5, 7) - 1]} de ${p.slice(0, 4)}`;
/** "2026-10-09…" → "09/10/26" */
const dataBr = s => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(2, 4)}`;
/** "2026-10-09T22:55:36" → "09/10/26 22:55" */
const dataHoraBr = s => dataBr(s) + (s.length > 10 ? " " + s.slice(11, 16) : "");
/** número pt-BR com c casas; vazio ou inválido → "—" */
const n = (v, c = 0) => (v == null || !isFinite(v) ? "—" : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }));
/** número com sinal (+3, −0,05, 0) */
const sn = (v, c = 0) => (v == null || !isFinite(v) ? "—" : (v > 1e-7 ? "+" : v < -1e-7 ? "−" : "") + n(Math.abs(v), c));
/** fração → "72%" */
const pct = v => (v == null || !isFinite(v) ? "—" : n(v * 100) + "%");

// ---------- SVG ----------
/** cria um elemento SVG dentro de `pai`; atributos vazios (null/undefined) são ignorados */
function S(pai, tag, at = {}, txt) {
  const e = document.createElementNS(NS_SVG, tag);
  for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]);
  if (txt != null) e.textContent = txt;
  pai.appendChild(e);
  return e;
}

/** tooltip que segue o ponteiro; `txt` pode ser HTML ou função(evento) → HTML.
 *  Fica à direita e abaixo do ponteiro; perto da borda direita ou de baixo da tela, troca de lado (v1.1). */
function dicaEm(el, txt) {
  const dica = document.getElementById("chu-dica");
  el.addEventListener("pointermove", e => {
    dica.innerHTML = typeof txt === "function" ? txt(e) : txt;
    dica.hidden = false;
    dica.style.transform = "none";
    const w = dica.offsetWidth, h = dica.offsetHeight;
    const x = e.clientX + 12 + w > innerWidth - 8 ? e.clientX - 12 - w : e.clientX + 12;
    const y = e.clientY + 12 + h > innerHeight - 8 ? e.clientY - 12 - h : e.clientY + 12;
    dica.style.left = Math.max(8, x) + "px";
    dica.style.top = Math.max(8, y) + "px";
  });
  el.addEventListener("pointerleave", () => { dica.hidden = true; });
}

// ---------- eixos ----------
/** marcas a cada `k` entre lo e hi (ex.: marcas(0, 520, 100) → 0, 100, …, 500) */
const marcas = (lo, hi, k) => { const s = []; for (let t = Math.ceil(lo / k) * k; t <= hi + 1e-9; t += k) s.push(+t.toFixed(6)); return s; };
/** passo "redondo" (1, 2 ou 5 × 10^n) para ter cerca de `alvo` marcas entre lo e hi */
const passo = (lo, hi, alvo = 5) => { const r = (hi - lo) / alvo || 1, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; };
/** eixo com limites arredondados: { a, b, t } (início, fim, marcas). `justo` arredonda a 1/4 do passo */
function eixo(lo, hi, alvo = 5, justo = false) {
  if (hi - lo < 1e-9) hi = lo + 1;
  const s = passo(lo, hi, alvo), f = justo ? s / 4 : s;
  const a = Math.floor(lo / f) * f, b = Math.ceil(hi / f) * f, t = [];
  for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) t.push(+v.toFixed(6));
  return { a, b, t };
}
/** meses que levam rótulo num eixo de tempo estreito: só jan e jul */
const rotuloDeMes = p => /-(01|07)$/.test(p);

// ---------- rótulos e cores ----------
/** afasta para cima rótulos de texto que se encostam (lista de { el, x, y }, na ordem de prioridade) */
function empilharRotulos(rotulos, largura = 46, altura = 12) {
  const postos = [];
  rotulos.forEach(r => {
    let y = r.y;
    while (postos.some(q => Math.abs(q.x - r.x) < largura && Math.abs(q.y - y) < altura)) y -= altura;
    r.el.setAttribute("y", y);
    postos.push({ x: r.x, y });
  });
}
/** fundo divergente para erros: azul acima de zero, vermelho abaixo, mais forte quanto maior |e| / escala */
const fundoErro = (e, escala) => {
  const f = Math.round(Math.min(1, Math.abs(e) / escala) * 70);
  return `color-mix(in srgb, ${e >= 0 ? "var(--accent)" : "var(--v1)"} ${f}%, var(--vazio))`;
};

/* Funções comuns às páginas de chuva (index.html: morning call; modelos.html: assertividade).
   Carregar depois de ../padrao/graficos.js e dados.js. */
const D = DADOS;
const BAC = Object.fromEntries(D.bacias.map(b => [b.id, b]));
const HOJE = D.rodadas[D.rodadas.length - 1];
const ONTEM = D.rodadas[D.rodadas.length - 2];
const PRIO = Object.values(D.regioes).flat();
const NOMES = { ...D.produtos, consenso: "Consenso (média das médias)", persistencia: "Persistência (chuva de ontem)", chuva_zero: "Chuva zero" };

const somaDias = (s, k) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
const difDias = (a, b) => Math.round((new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 864e5);
const nomeRodada = r => (r === HOJE ? "hoje" : difDias(HOJE, r) === 1 ? "ontem" : dataBr(r));
const diaMes = s => dataBr(s).slice(0, 5);

/** rodada de um produto disponível até a data `ate`: a do dia ou, se ainda não saiu (EC45 antes das ~10h), a mais recente (D008) */
function rodadaDe(prod, ate) {
  const rs = Object.keys(D.previsao[prod] || {}).filter(r => r <= ate).sort();
  return rs.length ? rs[rs.length - 1] : null;
}
/** chuva prevista (mm) pela rodada `rod` para o dia-alvo `alvo`: d_k da rodada D = MERGE de D+k+1 (F007) */
function prevDia(prod, rod, bacia, alvo) {
  const v = D.previsao[prod]?.[rod]?.mm[bacia]?.[difDias(alvo, rod) - 1];
  return v == null ? null : v;
}
/** acumulado (mm) nos dias-alvo HOJE+a … HOJE+b; null se faltar algum dia */
function prevJanela(prod, rod, bacia, [a, b]) {
  let s = 0;
  for (let i = a; i <= b; i++) { const v = prevDia(prod, rod, bacia, somaDias(HOJE, i)); if (v == null) return null; s += v; }
  return s;
}
const rotJanela = ([a, b]) => `D+${a} a D+${b} (${diaMes(somaDias(HOJE, a))} a ${diaMes(somaDias(HOJE, b))})`;
const marcarAbas = (id, v) => document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
function aoClicarAba(id, f) { document.getElementById(id).addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) f(b.dataset.v); }); }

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


  const MODELOS = Object.keys(D.produtos).filter(p => !D.longo_prazo.includes(p));  // EC45, GEFS35 e CFS: horizonte longo
  const TRES = ["AIFS", "ECENS_media", "GEFS_media"];
  const CENTRO = { AIFS: "ec", AIFSENS_media: "ec", ECENS_media: "ec", ECENS_m00: "ec", GFS: "noaa", GEFS_media: "noaa", GEFS_m00: "noaa", AIGEFS_media: "noaa" };
  const corMod = p => `var(--mod-${MODELOS.indexOf(p) + 1})`;
  const CURTO = { AIFS: "AIFS", AIFSENS_media: "AIFS ENS", AIGEFS_media: "AIGEFS", ECENS_media: "ECMWF ENS", ECENS_m00: "ECMWF ctrl", GEFS_media: "GEFS", GEFS_m00: "GEFS ctrl", GFS: "GFS" };
  // emenda com o longo prazo da mesma família (D017): ECMWF/AIFS → EC45; NOAA → GEFS 35 dias
  const FAMILIA = Object.fromEntries(MODELOS.map(p => [p, CENTRO[p] === "ec" ? "EC45_media" : "GEFS35_media"]));
  const HOR = ["D+1", "D+1 a D+3", "D+1 a D+5", "D+6 a D+10"];
  const R12 = Object.fromEntries(HOR.map(h => [h, resumo(amostra(h, 365, indicesBacias("")))]));
  const melhorDe = r => Object.keys(r).filter(p => D.produtos[p] || p === "consenso").sort((p, q) => r[p].eam - r[q].eam);
  const REF0 = melhorDe(R12["D+1 a D+5"]).find(p => MODELOS.includes(p)) ?? "AIFS";
  const est = {
    m: { ref: REF0, comp: ONTEM, modo: "var", grade: "um", tabPen: "t" },
    d: { ref: REF0, comp: ONTEM, jan: 0 },
    a: { ref: REF0, per: "mes", emenda: "nao" },
    s: { modo: "var" },
  };
  const ultimoDia = (p, r = rodadaDe(p, HOJE)) => Math.max(0, ...Object.values(D.previsao[p]?.[r]?.mm ?? {}).map(v => v.length));
  const rotPenta = (k, [a, b]) => `Penta ${k + 1} · D+${a} a D+${b}`;

  function opcoes(sel, lista, valor, f) { const s = document.getElementById(sel); s.innerHTML = lista.map(([v, t]) => `<option value="${v}">${t}</option>`).join(""); s.value = valor; s.onchange = () => f(s.value); }
  function topo() {
    document.getElementById("meta").innerHTML = `<span>Rodada 00Z de ${dataBr(HOJE)}</span><span>${MODELOS.length} modelos de médio prazo + 3 de longo prazo</span>` +
      `<span>Realizada: MERGE até ${dataBr(ULT_OBS)}</span><span class="atualizado">Gerado em ${dataHoraBr(D.gerado)}</span>`;
    const mods = MODELOS.map(p => [p, D.produtos[p]]), comps = D.rodadas.slice(0, -1).reverse().map(r => [r, `${dataBr(r)}${r === ONTEM ? " (ontem)" : ""}`]);
    opcoes("m-ref", mods, est.m.ref, v => { est.m.ref = v; mapas(); });
    opcoes("m-comp", comps, est.m.comp, v => { est.m.comp = v; mapas(); });
    opcoes("d-comp", comps, est.d.comp, v => { est.d.comp = v; grafico(); });
    opcoes("a-ref", mods, est.a.ref, v => { est.a.ref = v; acumulado(); });
    aoClicarAba("m-modo", v => { est.m.modo = v; mapas(); });
    aoClicarAba("m-grade", v => { est.m.grade = v; mapas(); });
    aoClicarAba("m-tab-pen", v => { est.m.tabPen = v; tabelaModelos(); });
    aoClicarAba("d-jan", v => { est.d.jan = +v; grafico(); });
    aoClicarAba("a-per", v => { est.a.per = v; acumulado(); });
    aoClicarAba("a-emenda", v => { est.a.emenda = v; acumulado(); });
    aoClicarAba("s-modo", v => { est.s.modo = v; semanas(); });
  }

  // ---------- 1. mapas por pêntada ----------
  const PROJ = (() => {
    // recorte nas bacias acompanhadas (as do extremo norte, fora da lista, deixavam o mapa alto e vazio)
    const pts = D.geo.filter(f => BAC[f.id].prioritaria).flatMap(f => f.aneis.flat()), m = 0.4;
    const lo0 = Math.min(...pts.map(q => q[0])) - m, lo1 = Math.max(...pts.map(q => q[0])) + m, la0 = Math.min(...pts.map(q => q[1])) - m, la1 = Math.max(...pts.map(q => q[1])) + m;
    const k = Math.cos(((la0 + la1) / 2) * Math.PI / 180), w = 360, esc = w / ((lo1 - lo0) * k);
    return { w, h: (la1 - la0) * esc, xy: ([lo, la]) => [(lo - lo0) * k * esc, (la1 - la) * esc] };
  })();
  /** três pêntadas a partir de amanhã; a 3ª encurta se o modelo não chega a D+15 e, na variação, até onde a rodada de comparação também chega */
  function pentadas(p) {
    let fim = Math.min(15, ultimoDia(p));
    if (est.m.modo === "var") { const rc = rodadaDe(p, est.m.comp); if (rc) fim = Math.min(fim, ultimoDia(p) - difDias(HOJE, rc)); }
    return [[1, 5], [6, 10], [11, fim]];
  }
  function valorMapa(p, id, j) {
    const h = prevJanela(p, rodadaDe(p, HOJE), id, j);
    if (est.m.modo === "prev") return h;
    const c = prevJanela(p, rodadaDe(p, est.m.comp), id, j);
    return h == null || c == null ? null : h - c;
  }
  let VMAX_MAPA = 1;
  const corMapa = v => v == null ? "var(--vazio)" : est.m.modo === "var" ? fundoErro(v, VMAX_MAPA) : `color-mix(in srgb, var(--accent) ${Math.round(6 + 84 * Math.min(1, v / VMAX_MAPA))}%, var(--vazio))`;

  function mapas() {
    marcarAbas("m-modo", est.m.modo); marcarAbas("m-grade", est.m.grade);
    const mods = est.m.grade === "tres" ? [...new Set([est.m.ref, ...TRES])].slice(0, 3) : [est.m.ref];
    const grade = mods.map(p => [p, pentadas(p).map(j => Object.fromEntries(D.geo.map(f => [f.id, valorMapa(p, f.id, j)])))]);
    // escala comum aos mapas e à tabela (todos os modelos, bacias acompanhadas): percentil 95 dos valores, para um extremo
    // isolado não desbotar todo o resto; acima dele, cor cheia
    const absv = MODELOS.flatMap(p => pentadas(p).flatMap(j => PRIO.map(id => valorMapa(p, id, j)))).filter(v => v != null).map(Math.abs).sort((a, b) => a - b);
    VMAX_MAPA = Math.max(1, absv[Math.floor(0.95 * (absv.length - 1))] ?? 1);
    const box = document.getElementById("mapas"); box.replaceChildren();
    for (const [p, ms] of grade) {
      if (mods.length > 1) { const t = document.createElement("div"); t.className = "linha"; t.textContent = D.produtos[p] + (p === est.m.ref ? " · selecionado" : ""); box.appendChild(t); }
      pentadas(p).forEach((j, k) => {
        const d = document.createElement("div"); d.className = "cartao-mapa";
        d.innerHTML = `<div class="cab"><b>${rotPenta(k, j)}</b><span>${diaMes(somaDias(HOJE, j[0]))} a ${diaMes(somaDias(HOJE, j[1]))}</span></div>`;
        const svg = S(d, "svg", { viewBox: `0 0 ${PROJ.w} ${PROJ.h}`, role: "img", "aria-label": `${D.produtos[p]}, ${rotPenta(k, j)}` });
        for (const f of D.geo) {
          const v = ms[k][f.id], b = BAC[f.id];
          const dp = f.aneis.map(a => "M" + a.map(c => PROJ.xy(c).map(z => z.toFixed(1)).join(",")).join("L") + "Z").join("");
          dicaEm(S(svg, "path", { d: dp, fill: corMapa(v), class: "bacia" + (b.prioritaria ? "" : " sec") }),
            `<b>${b.nome}</b> · ${D.produtos[p]}, ${rotPenta(k, j)}<br>${est.m.modo === "var" ? `${sn(v, 1)} mm contra ${nomeRodada(est.m.comp)}` : `${n(v, 1)} mm`}`);
        }
        for (const f of D.geo) if (BAC[f.id].prioritaria && ms[k][f.id] != null) {
          const [x, y] = PROJ.xy(f.ponto), v = ms[k][f.id];
          S(svg, "text", { x, y: y + 3, "text-anchor": "middle", class: "num" }, est.m.modo === "var" ? sn(v, 0) : n(v, 0));
        }
        box.appendChild(d);
      });
    }
    document.getElementById("tt-mapas").textContent = est.m.modo === "var" ? `Variação da chuva prevista (mm): rodada de hoje menos a de ${nomeRodada(est.m.comp)}` : "Chuva prevista acumulada na pêntada (mm), rodada de hoje";
    const grad = est.m.modo === "var" ? `linear-gradient(90deg, ${fundoErro(-VMAX_MAPA, VMAX_MAPA)}, var(--vazio), ${fundoErro(VMAX_MAPA, VMAX_MAPA)})` : `linear-gradient(90deg, color-mix(in srgb, var(--accent) 6%, var(--vazio)), var(--accent))`;
    document.getElementById("escala").innerHTML = `<span>${est.m.modo === "var" ? sn(-VMAX_MAPA, 0) : 0}</span><span class="barra" style="background:${grad}"></span><span>${est.m.modo === "var" ? sn(VMAX_MAPA, 0) : n(VMAX_MAPA, 0)} mm</span>`;
    document.getElementById("leg-mapas").textContent = (est.m.modo === "var" ? "Azul: mais chuva prevista que antes; vermelho: menos. " : "Mais escuro: mais chuva. ") +
      "Número dentro das 18 bacias acompanhadas; as demais, esmaecidas. Mesma escala em todos os mapas e na tabela (cor cheia a partir do percentil 95). A Penta 3 termina no último dia que o modelo alcança" +
      (est.m.modo === "var" ? " nas duas rodadas comparadas (a mais antiga enxerga menos à frente)." : " (AIFS e ECMWF ENS: D+14).");
    tabelaModelos();
  }

  /** tabela colapsada: por modelo, o total do horizonte do mapa (Penta 1 ao fim da Penta 3) ou uma pêntada, pelos botões */
  function tabelaModelos() {
    marcarAbas("m-tab-pen", est.m.tabPen);
    const jan = p => (est.m.tabPen === "t" ? [1, pentadas(p)[2][1]] : pentadas(p)[+est.m.tabPen]);
    const vals = Object.fromEntries(MODELOS.map(p => [p, Object.fromEntries(PRIO.map(id => [id, valorMapa(p, id, jan(p))]))]));
    const absv = Object.values(vals).flatMap(m => Object.values(m)).filter(v => v != null).map(Math.abs).sort((a, b) => a - b);
    const vmax = Math.max(1, absv[Math.floor(0.95 * (absv.length - 1))] ?? 1);
    const cor = v => v == null ? "transparent" : est.m.modo === "var" ? fundoErro(v, vmax) : `color-mix(in srgb, var(--accent) ${Math.round(6 + 84 * Math.min(1, v / vmax))}%, var(--vazio))`;
    const f = x => (x == null ? "—" : Math.round(x) === 0 ? "0" : est.m.modo === "var" ? sn(x, 0) : n(x, 0));  // sem "−0"/"+0"
    let h = `<thead><tr><th>Bacia</th>${MODELOS.map(p => `<th class="sub" title="${D.produtos[p]}">${CURTO[p]}<br><span style="text-transform:none">D+${jan(p)[0]} a D+${jan(p)[1]}</span></th>`).join("")}</tr></thead><tbody>`;
    for (const [reg, ids] of Object.entries(D.regioes)) {
      h += `<tr><td class="regiao" colspan="${1 + MODELOS.length}">${reg}</td></tr>`;
      for (const id of ids) h += `<tr><td>${BAC[id].nome}</td>` + MODELOS.map(p => {
        const v = vals[p][id];
        return `<td class="cel" style="background:${cor(v)}" title="${BAC[id].nome} · ${D.produtos[p]} · D+${jan(p)[0]} a D+${jan(p)[1]}: ${est.m.modo === "var" ? sn(v, 1) : n(v, 1)} mm">${f(v)}</td>`;
      }).join("") + `</tr>`;
    }
    document.getElementById("tab-mod").innerHTML = h + "</tbody>";
  }

  // ---------- 2. dispersão de todos os modelos ----------
  const JANS = [[1, 5], [6, 10]];
  function listaModelos() {
    const mk = p => `<button type="button" data-v="${p}"><i class="bola" style="background:${corMod(p)}"></i>${D.produtos[p]}</button>`;
    const box = document.getElementById("lista-mod");
    box.innerHTML = `<div class="grupo">ECMWF</div>` + MODELOS.filter(p => CENTRO[p] === "ec").map(mk).join("") +
      `<div class="grupo">NOAA</div>` + MODELOS.filter(p => CENTRO[p] === "noaa").map(mk).join("");
    box.onclick = ev => { const b = ev.target.closest("button"); if (b) { est.d.ref = b.dataset.v; grafico(); } };
  }
  function grafico() {
    marcarAbas("d-jan", String(est.d.jan)); marcarAbas("lista-mod", est.d.ref);
    document.getElementById("s-mod").parentElement.style.setProperty("--cor-destaque", corMod(est.d.ref));  // legenda na cor do destaque
    const J = JANS[est.d.jan], ref0 = est.d.ref;
    const svg = document.getElementById("g-mod"); svg.replaceChildren();
    document.getElementById("tt-mod").textContent = `${rotPenta(est.d.jan, J)} (${diaMes(somaDias(HOJE, J[0]))} a ${diaMes(somaDias(HOJE, J[1]))}) · destaque ${D.produtos[ref0]}, hoje contra ${nomeRodada(est.d.comp)}`;
    const val = (p, id) => ({ h: prevJanela(p, rodadaDe(p, HOJE), id, J), c: prevJanela(p, rodadaDe(p, est.d.comp), id, J) });
    const linhas = []; for (const [reg, ids] of Object.entries(D.regioes)) { linhas.push({ reg }); ids.forEach(id => linhas.push({ id, v: Object.fromEntries(MODELOS.map(p => [p, val(p, id)])) })); }
    const vmax = Math.max(5, ...linhas.filter(l => l.v).flatMap(l => Object.values(l.v).flatMap(o => [o.h, o.c])).filter(x => x != null));
    const w = 860, lh = 24, rh = 22, mg = { l: 150, r: 150, t: 22 };
    const h = mg.t + linhas.reduce((s, l) => s + (l.reg ? rh : lh), 0) + 6;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const e = eixo(0, vmax, 6), x = v => mg.l + (w - mg.l - mg.r) * v / e.b;
    e.t.forEach(t => { S(svg, "line", { x1: x(t), x2: x(t), y1: mg.t - 4, y2: h - 4, stroke: "var(--rule)" }); S(svg, "text", { x: x(t), y: mg.t - 8, "text-anchor": "middle" }, n(t)); });
    S(svg, "text", { x: w - mg.r + 86, y: mg.t - 8, "text-anchor": "end" }, "Δ (mm)");
    S(svg, "text", { x: w - 6, y: mg.t - 8, "text-anchor": "end" }, "▲ ▼");
    let y = mg.t;
    for (const l of linhas) {
      if (l.reg) { S(svg, "text", { x: 0, y: y + 15, style: "letter-spacing:.06em;text-transform:uppercase;font-size:9.5px" }, l.reg); y += rh; continue; }
      const cy = y + lh / 2, v = l.v, ref = v[ref0], hs = MODELOS.map(p => v[p].h).filter(a => a != null);
      S(svg, "text", { x: 6, y: cy + 4, class: "forte", style: "font-family:var(--f-body);font-size:12px" }, BAC[l.id].nome);
      if (hs.length) S(svg, "rect", { x: x(Math.min(...hs)), y: cy - 4, width: Math.max(2, x(Math.max(...hs)) - x(Math.min(...hs))), height: 8, rx: 4, fill: "var(--vazio)" });
      for (const p of MODELOS) {
        if (p === ref0 || v[p].h == null) continue;
        dicaEm(S(svg, "circle", { cx: x(v[p].h), cy, r: 4, fill: "var(--ink-3)", opacity: 0.75, stroke: "var(--surface)", "stroke-width": 1 }),
          `<b>${BAC[l.id].nome}</b> · ${D.produtos[p]}<br>hoje ${n(v[p].h, 1)} mm · ${nomeRodada(est.d.comp)} ${n(v[p].c, 1)} mm (${sn(v[p].h - v[p].c, 1)})`);
      }
      const alvoDica = desenhaMudanca(svg, ref, x, cy, corMod(ref0));
      if (alvoDica) dicaEm(alvoDica, `<b>${BAC[l.id].nome}</b> · ${D.produtos[ref0]} (destaque)<br>hoje ${n(ref.h, 1)} mm · ${nomeRodada(est.d.comp)} ${n(ref.c, 1)} mm (${sn(ref.h - ref.c, 1)})`);
      const d = ref.h - ref.c;
      S(svg, "rect", { x: w - mg.r + 22, y: cy - 9, width: 64, height: 18, rx: 3, fill: isFinite(d) ? fundoErro(d, 30) : "transparent" });
      S(svg, "text", { x: w - mg.r + 80, y: cy + 4, "text-anchor": "end", class: "forte" }, sn(d, 1));
      const ds = MODELOS.map(p => v[p].h - v[p].c).filter(isFinite);
      S(svg, "text", { x: w - 6, y: cy + 4, "text-anchor": "end" }, `${ds.filter(a => a > 1).length}  ${ds.filter(a => a < -1).length}`);
      y += lh;
    }
  }

  /** mudança do modelo em destaque, de ontem para hoje (V3, escolhida entre 11 variações; D022): bolinha pequena e clara na rodada de
      comparação, linha e bolinha cheia em hoje, na cor do modelo; mudança menor que 1 mm, só a bolinha de hoje. Devolve o alvo do tooltip. */
  function desenhaMudanca(svg, ref, x, cy, cm) {
    if (ref.h == null) return null;
    const xh = x(ref.h);
    if (ref.c != null && Math.abs(ref.h - ref.c) >= 1) {
      S(svg, "line", { x1: x(ref.c), x2: xh, y1: cy, y2: cy, stroke: cm, "stroke-width": 2 });
      S(svg, "circle", { cx: x(ref.c), cy, r: 3.4, fill: cm, opacity: 0.85 });
    }
    return S(svg, "circle", { cx: xh, cy, r: 6, fill: cm, stroke: "var(--surface)", "stroke-width": 2 });
  }

  // ---------- em quem confiar ----------
  function confianca() {
    const txt = HOR.map(h => {
      const o = melhorDe(R12[h]); if (o.length < 2) return "";
      const emp = o.slice(1).filter(p => R12[h][p].empata);
      return emp.length ? `<b>${h}</b>: empate entre ${[o[0], ...emp].map(p => NOMES[p]).join(", ")}` : `<b>${h}</b>: ${NOMES[o[0]]} (erra ${n(R12[h][o[1]].dif, 1)} mm menos que o 2º)`;
    }).filter(Boolean).join("; ");
    const r7 = resumo(amostra("D+1 a D+3", 7, indicesBacias(""))), ord = melhorDe(r7), emp = ord.slice(1).filter(p => r7[p].empata);
    const t7 = ord.length ? ` Nos últimos 7 dias, de D+1 a D+3, o menor erro foi do <b>${NOMES[ord[0]]}</b> (${n(r7[ord[0]].eam, 1)} mm)` + (emp.length ? `, empatado com ${emp.map(p => NOMES[p]).join(", ")}` : "") + "." : "";
    document.getElementById("confianca").innerHTML = `Em quem confiar, pelo acerto do último ano: ${txt}.${t7} <a href="#chu/modelos">Ver o acerto dos modelos</a>.`;
  }

  // ---------- 3. acumulado × climatologia ----------
  const fimDoMes = s => { const d = new Date(s + "T00:00:00Z"); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10); };
  const mesesAtras = (s, k) => { const d = new Date(s + "T00:00:00Z"); d.setUTCMonth(d.getUTCMonth() - k); return d.toISOString().slice(0, 10); };
  function climDia(id, dia) { const i = A.bacias.indexOf(id); return i < 0 ? null : A.clim[diaDoAno(dia) - 1]?.[i] ?? null; }

  /** série diária de uma bacia: realizada (obs), dias ainda sem MERGE pela rodada de ontem, prevista e emenda */
  function serieBacia(id, ini, fim) {
    const p = est.a.ref, rh = rodadaDe(p, HOJE), ro = rodadaDe(p, ONTEM), longo = FAMILIA[p], rl = rodadaDe(longo, HOJE);
    const out = [];
    for (let d = ini; d <= fim; d = somaDias(d, 1)) {
      let v = null, tipo = null;
      if (d <= ULT_OBS) { v = D.observado[d]?.mm[id] ?? null; tipo = "obs"; }
      else if (d <= HOJE) { v = prevDia(p, ro, id, d); tipo = "ontem"; }
      else {
        v = prevDia(p, rh, id, d); tipo = "prev";
        if (v == null && est.a.emenda === "sim" && rl) { v = prevDia(longo, rl, id, d); tipo = "emenda"; }
      }
      if (v == null) { if (d > HOJE) break; continue; }
      out.push({ d, v, tipo, c: climDia(id, d) });
    }
    return out;
  }

  function acumulado() {
    marcarAbas("a-per", est.a.per); marcarAbas("a-emenda", est.a.emenda);
    const inicioMes = s => s.slice(0, 8) + "01", mesAnt = somaDias(inicioMes(HOJE), -1);
    const ini = est.a.per === "anterior" ? inicioMes(mesAnt) : est.a.per === "mes" ? inicioMes(HOJE) : mesesAtras(HOJE, +est.a.per);
    const fimPer = est.a.per === "anterior" ? mesAnt : somaDias(HOJE, 60);  // mês atual: segue até o fim da previsão
    const fimMes = est.a.per === "mes" ? fimDoMes(HOJE) : null;
    const longo = FAMILIA[est.a.ref];
    const series = Object.fromEntries(PRIO.map(id => {
      const s = serieBacia(id, ini, fimPer); let a = 0, ac = 0;
      for (const x of s) { a += x.v; x.a = a; if (x.c != null) { ac += x.c; x.ac = ac; } }
      return [id, s];
    }));
    const fim = Object.values(series).reduce((m, s) => (s.length && s.at(-1).d > m ? s.at(-1).d : m), ini);
    const dias = []; for (let d = ini; d <= fim; d = somaDias(d, 1)) dias.push(d);
    const vmax = Math.max(1, ...Object.values(series).flatMap(s => s.flatMap(y => [y.a, y.ac ?? 0])));
    document.getElementById("sub-acu").innerHTML = `De <b>${dataBr(ini)}</b> a <b>${dataBr(fim)}</b> · ${D.produtos[est.a.ref]}` +
      (est.a.emenda === "sim" ? `, emendado com ${D.produtos[longo]} (rodada de ${nomeRodada(rodadaDe(longo, HOJE))})` : "") +
      (fimMes && fim < fimMes ? ` · a previsão não chega ao fim do mês (${dataBr(fimMes)})${est.a.emenda === "nao" ? "; use a emenda para completar" : ""}` : "");
    const box = document.getElementById("acum"); box.replaceChildren();
    const w = 300, hh = 130, mg = { l: 34, r: 8, t: 8, b: 16 }, e = eixo(0, vmax, 3);
    const x = d => mg.l + dias.indexOf(d) * (w - mg.l - mg.r) / Math.max(1, dias.length - 1), y = v => mg.t + (hh - mg.t - mg.b) * (1 - v / e.b);
    const rotTipo = { obs: "realizada", ontem: "rodada de ontem", prev: "prevista", emenda: "emenda " + D.produtos[longo] };
    for (const [reg, todos] of Object.entries(D.regioes)) {
      const ids = todos.filter(id => series[id].length); if (!ids.length) continue;  // Teles Pires entra sem a linha de climatologia
      const t = document.createElement("div"); t.className = "rotulo"; t.style.margin = "14px 0 6px"; t.textContent = reg; box.appendChild(t);
      const grade = document.createElement("div"); grade.className = "mini6"; box.appendChild(grade);
      for (const id of ids) {
        const s = series[id], ult = s.at(-1), pct = ult?.ac ? ult.a / ult.ac : null;
        const noFimMes = fimMes ? s.find(z => z.d === fimMes) : null, pctMes = noFimMes?.ac ? noFimMes.a / noFimMes.ac : null;
        const txt = pct == null ? "sem climatologia" : pctMes != null ? `mês ${n(pctMes * 100, 0)}% · até ${diaMes(ult.d)} ${n(pct * 100, 0)}%` : `${n(pct * 100, 0)}% da normal`;
        const d = document.createElement("div"); d.className = "mini";
        d.innerHTML = `<div class="ttl">${BAC[id].nome}<span class="pct">${txt}</span></div>`;
        const svg = S(d, "svg", { viewBox: `0 0 ${w} ${hh}`, role: "img", "aria-label": `Chuva acumulada em ${BAC[id].nome}` });
        e.t.forEach(tk => { S(svg, "line", { x1: mg.l, x2: w - mg.r, y1: y(tk), y2: y(tk), stroke: "var(--rule)" }); S(svg, "text", { x: mg.l - 4, y: y(tk) + 3, "text-anchor": "end" }, n(tk)); });
        if (dias.includes(HOJE)) S(svg, "line", { x1: x(HOJE), x2: x(HOJE), y1: mg.t, y2: hh - mg.b, stroke: "var(--ink-3)", "stroke-dasharray": "2 3" });
        const clim = s.filter(z => z.ac != null).map(z => `${x(z.d)},${y(z.ac)}`);
        if (clim.length > 1) S(svg, "polyline", { points: clim.join(" "), fill: "none", stroke: "var(--ink-3)", "stroke-width": 1.3, "stroke-dasharray": "4 3" });
        // cada trecho começa no último ponto do anterior, para a linha não ter buraco
        const trecho = tipos => s.filter((z, i) => tipos.includes(z.tipo) || (i + 1 < s.length && tipos.includes(s[i + 1].tipo))).map(z => `${x(z.d)},${y(z.a)}`);
        const desenha = (pts, at) => { if (pts.length > 1) S(svg, "polyline", { points: pts.join(" "), fill: "none", ...at }); };
        desenha(s.filter(z => z.tipo === "obs").map(z => `${x(z.d)},${y(z.a)}`), { stroke: "var(--ink)", "stroke-width": 1.8 });
        desenha(trecho(["ontem", "prev"]), { stroke: "var(--accent)", "stroke-width": 2, "stroke-dasharray": "5 3" });
        desenha(trecho(["emenda"]), { stroke: "var(--accent)", "stroke-width": 1.8, "stroke-dasharray": "1.5 3" });
        // eixo X: início, fim do mês (tique + data, no mês atual) e fim; a data do fim some se encostar na do fim do mês
        S(svg, "text", { x: mg.l, y: hh - 3 }, diaMes(ini));
        const marcaMes = fimMes && dias.includes(fimMes) && fimMes !== fim;
        if (marcaMes) {
          S(svg, "line", { x1: x(fimMes), x2: x(fimMes), y1: hh - mg.b, y2: hh - mg.b + 4, stroke: "var(--ink-2)", "stroke-width": 1.2 });
          S(svg, "text", { x: x(fimMes), y: hh - 3, "text-anchor": "middle" }, diaMes(fimMes));
        }
        if (!marcaMes || x(fim) - x(fimMes) > 34) S(svg, "text", { x: w - mg.r, y: hh - 3, "text-anchor": "end" }, diaMes(fim));
        s.forEach(z => dicaEm(S(svg, "rect", { x: x(z.d) - 3, y: mg.t, width: 6, height: hh - mg.t - mg.b, fill: "transparent" }),
          `<b>${BAC[id].nome}</b> · ${dataBr(z.d)} (${rotTipo[z.tipo]})<br>dia ${n(z.v, 1)} mm · acumulado ${n(z.a, 0)} mm` +
          (z.ac != null ? `<br>climatologia acumulada ${n(z.ac, 0)} mm (${n(z.a / z.ac * 100, 0)}%)` : "")));
        grade.appendChild(d);
      }
    }
  }

  // ---------- 4. ECMWF 45 dias ----------
  function semanas() {
    marcarAbas("s-modo", est.s.modo);
    const p = "EC45_media", r = rodadaDe(p, HOJE), ra = Object.keys(D.previsao[p]).filter(x => x < r).sort().at(-1);
    const pent = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25], [26, 30]], varia = est.s.modo === "var";
    document.getElementById("tt-sem").textContent = varia
      ? `Variação da chuva acumulada por pêntada (mm): rodada de ${nomeRodada(r)} (preliminar) menos a de ${ra ? dataBr(ra) : "—"}`
      : `Chuva acumulada por pêntada (mm), rodada de ${nomeRodada(r)} (preliminar)` + (r !== HOJE ? " · a de hoje sai por volta das 09h30" : "");
    const val = (id, j) => { const v = prevJanela(p, r, id, j); if (!varia) return v; const a = ra ? prevJanela(p, ra, id, j) : null; return v == null || a == null ? null : v - a; };
    const vmax = Math.max(1, ...PRIO.flatMap(id => pent.map(j => Math.abs(val(id, j) ?? 0))));
    let h = `<thead><tr><th>Bacia</th>${pent.map((j, k) => `<th class="n" title="D+${j[0]} a D+${j[1]}">Penta ${k + 1}<br><span style="text-transform:none">${diaMes(somaDias(HOJE, j[0]))}–${diaMes(somaDias(HOJE, j[1]))}</span></th>`).join("")}</tr></thead><tbody>`;
    for (const [reg, ids] of Object.entries(D.regioes)) {
      h += `<tr><td class="regiao" colspan="${pent.length + 1}">${reg}</td></tr>`;
      for (const id of ids) h += `<tr><td>${BAC[id].nome}</td>` + pent.map((j, k) => {
        const v = val(id, j);
        const bg = v == null ? "transparent" : varia ? fundoErro(v, vmax) : `color-mix(in srgb, var(--accent) ${Math.round(4 + 50 * Math.min(1, v / vmax))}%, var(--surface))`;
        return `<td class="cel" style="background:${bg}" title="${BAC[id].nome}, Penta ${k + 1}: ${varia ? sn(v, 1) : n(v, 1)} mm">${varia ? sn(v, 0) : n(v, 0)}</td>`;
      }).join("") + `</tr>`;
    }
    document.getElementById("tab-sem").innerHTML = h + "</tbody>";
    document.getElementById("leg-sem").textContent = (varia ? "Azul: mais chuva que na rodada anterior; vermelho: menos. " : "Mais escuro: mais chuva. ") +
      "Nas semanas 3 a 6 o ECMWF 45 dias tem errado mais que a climatologia (ver Acerto dos modelos): leia como tendência, não como valor.";
  }

  topo(); listaModelos(); mapas(); grafico(); confianca(); acumulado(); semanas();

  return { pegar: nm => eval(nm) };
};
window.CHU_PAGINAS["ena"] = function (el) {
  el.innerHTML = "\n  \n\n  <div class=\"meta\" id=\"meta\"></div>\n\n  <p class=\"proposta\" id=\"proposta\"></p>\n\n  <section aria-labelledby=\"s-sub\">\n    <h2 id=\"s-sub\">ENA Di\u00e1ria por Submercado em Todos os Modelos</h2>\n    <div class=\"filtros\">\n      <div class=\"abas\" id=\"vis\" role=\"group\" aria-label=\"Vis\u00e3o\">\n        <button type=\"button\" data-v=\"mod\" aria-pressed=\"true\">Modelos lado a lado</button>\n        <button type=\"button\" data-v=\"evo\">Evolu\u00e7\u00e3o das rodadas</button>\n      </div>\n      <label id=\"lab-comp\">Comparar com <select id=\"comp\"></select></label>\n      <label id=\"lab-nrod\" hidden>Rodadas <select id=\"nrod\"></select></label>\n      <div class=\"abas\" id=\"un\" role=\"group\" aria-label=\"Unidade\">\n        <button type=\"button\" data-v=\"mw\" aria-pressed=\"true\">MWmed</button>\n        <button type=\"button\" data-v=\"mlt\">% da MLT</button>\n      </div>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\" id=\"tt-sub\"></div>\n      <div class=\"disp\">\n        <div class=\"paineis\" id=\"paineis\"></div>\n        <div class=\"lista-mod\" id=\"lista-mod\" role=\"group\" aria-label=\"Modelo em destaque\"></div>\n      </div>\n      <div class=\"legenda-mini\" id=\"legenda-mod\">\n        <span><i class=\"l\" style=\"border-color:var(--ink)\"></i>Realizada (ONS)</span>\n        <span><i class=\"bola-oca\"></i>Valor inicial da Tempo OK (D\u22121)</span>\n        <span><i class=\"l\" style=\"border-color:var(--cor-destaque)\"></i>Selecionado, hoje (cor do modelo)</span>\n        <span><i class=\"t\" style=\"border-color:var(--cor-destaque)\"></i>Selecionado, rodada comparada</span>\n        <span><i class=\"l\" style=\"border-color:var(--ink-3);opacity:.6\"></i>Demais modelos, hoje</span>\n        <span><i style=\"background:var(--vazio);height:8px;width:18px\"></i>Faixa entre os modelos</span>\n      </div>\n      <div class=\"legenda-mini\" id=\"legenda-evo\" hidden>\n        <span><i class=\"l\" style=\"border-color:var(--ink)\"></i>Realizada (ONS)</span>\n        <span><i class=\"degrade\"></i>Rodadas do modelo, da mais antiga (apagada) \u00e0 de hoje (cor cheia)</span>\n        <span><i class=\"bola-oca\"></i>In\u00edcio de cada rodada (D\u22121)</span>\n      </div>\n      <p class=\"leg\" id=\"leg-sub\"></p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-var\">\n    <h2 id=\"s-var\">Varia\u00e7\u00e3o da ENA Prevista por P\u00eantada, em Todos os Modelos</h2>\n    <div class=\"filtros\">\n      <div class=\"abas\" id=\"nivel\" role=\"group\" aria-label=\"N\u00edvel\">\n        <button type=\"button\" data-v=\"subsistema\" aria-pressed=\"true\">Submercados</button>\n        <button type=\"button\" data-v=\"ree\">Submercados e REEs</button>\n      </div>\n      <div class=\"abas\" id=\"jan\" role=\"group\" aria-label=\"P\u00eantada\">\n        <button type=\"button\" data-v=\"0\" aria-pressed=\"true\">Penta 1 \u00b7 D+1 a D+5</button>\n        <button type=\"button\" data-v=\"1\">Penta 2 \u00b7 D+6 a D+10</button>\n        <button type=\"button\" data-v=\"2\">D+11 ao fim</button>\n      </div>\n      <div class=\"abas\" id=\"modo\" role=\"group\" aria-label=\"Varia\u00e7\u00e3o ou previs\u00e3o\">\n        <button type=\"button\" data-v=\"var\" aria-pressed=\"true\">Varia\u00e7\u00e3o</button>\n        <button type=\"button\" data-v=\"prev\">Previs\u00e3o</button>\n      </div>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\" id=\"tt-var\"></div>\n      <div class=\"rolagem\"><table class=\"compacta\" id=\"tab-var\"></table></div>\n      <p class=\"leg\" id=\"leg-var\"></p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-ace\">\n    <h2 id=\"s-ace\">Erro da ENA Prevista por Submercado e Anteced\u00eancia</h2>\n    <div class=\"filtros\">\n      <div class=\"abas\" id=\"estacao\" role=\"group\" aria-label=\"Esta\u00e7\u00e3o\">\n        <button type=\"button\" data-v=\"todas\" aria-pressed=\"true\">12 meses</button>\n        <button type=\"button\" data-v=\"\u00famida\">\u00damida (nov\u2013abr)</button>\n        <button type=\"button\" data-v=\"seca\">Seca (mai\u2013out)</button>\n      </div>\n      <div class=\"abas\" id=\"anc\" role=\"group\" aria-label=\"Ponto de partida\">\n        <button type=\"button\" data-v=\"nao\" aria-pressed=\"true\">ENA da Tempo OK</button>\n        <button type=\"button\" data-v=\"sim\">Ancorada no ONS</button>\n      </div>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\" id=\"tt-ace\"></div>\n      <div class=\"paineis\" id=\"paineis-ace\"></div>\n      <div class=\"legenda-mini\">\n        <span><i class=\"l\" style=\"border-color:var(--cor-destaque)\"></i>Selecionados (cor do modelo)</span>\n        <span><i class=\"l\" style=\"border-color:var(--ink-3);opacity:.6\"></i>Demais modelos</span>\n        <span><i class=\"t\" style=\"border-color:var(--ink)\"></i>Persist\u00eancia (ENA do ONS de D\u22122)</span>\n      </div>\n      <p class=\"leg\" id=\"leg-ace\"></p>\n    </div>\n  </section>\n\n  <div class=\"aviso\" id=\"aviso\"></div>\n";
/* Padrão visual Quant Energia · v1.1 · 2026-10 · graficos.js
   Funções pequenas para gráficos em SVG e textos em pt-BR, sem biblioteca. Regras de uso em GUIA.md.
   Carregar antes do script da página: <script src="../padrao/graficos.js"></script>
   A página precisa de <div class="dica" id="dica" hidden></div> para os tooltips (dicaEm). */

const NS_SVG = "http://www.w3.org/2000/svg";
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// ---------- textos ----------
/** "2026-10" → "out/26" */
const rot = p => `${MES[+p.slice(5, 7) - 1]}/${p.slice(2, 4)}`;
/** "2026-10" → "outubro de 2026" */
const rotLongo = p => `${MESL[+p.slice(5, 7) - 1]} de ${p.slice(0, 4)}`;
/** "2026-10-09…" → "09/10/26" */
const dataBr = s => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(2, 4)}`;
/** "2026-10-09T22:55:36" → "09/10/26 22:55" */
const dataHoraBr = s => dataBr(s) + (s.length > 10 ? " " + s.slice(11, 16) : "");
/** número pt-BR com c casas; vazio ou inválido → "—" */
const n = (v, c = 0) => (v == null || !isFinite(v) ? "—" : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }));
/** número com sinal (+3, −0,05, 0) */
const sn = (v, c = 0) => (v == null || !isFinite(v) ? "—" : (v > 1e-7 ? "+" : v < -1e-7 ? "−" : "") + n(Math.abs(v), c));
/** fração → "72%" */
const pct = v => (v == null || !isFinite(v) ? "—" : n(v * 100) + "%");

// ---------- SVG ----------
/** cria um elemento SVG dentro de `pai`; atributos vazios (null/undefined) são ignorados */
function S(pai, tag, at = {}, txt) {
  const e = document.createElementNS(NS_SVG, tag);
  for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]);
  if (txt != null) e.textContent = txt;
  pai.appendChild(e);
  return e;
}

/** tooltip que segue o ponteiro; `txt` pode ser HTML ou função(evento) → HTML.
 *  Fica à direita e abaixo do ponteiro; perto da borda direita ou de baixo da tela, troca de lado (v1.1). */
function dicaEm(el, txt) {
  const dica = document.getElementById("chu-dica");
  el.addEventListener("pointermove", e => {
    dica.innerHTML = typeof txt === "function" ? txt(e) : txt;
    dica.hidden = false;
    dica.style.transform = "none";
    const w = dica.offsetWidth, h = dica.offsetHeight;
    const x = e.clientX + 12 + w > innerWidth - 8 ? e.clientX - 12 - w : e.clientX + 12;
    const y = e.clientY + 12 + h > innerHeight - 8 ? e.clientY - 12 - h : e.clientY + 12;
    dica.style.left = Math.max(8, x) + "px";
    dica.style.top = Math.max(8, y) + "px";
  });
  el.addEventListener("pointerleave", () => { dica.hidden = true; });
}

// ---------- eixos ----------
/** marcas a cada `k` entre lo e hi (ex.: marcas(0, 520, 100) → 0, 100, …, 500) */
const marcas = (lo, hi, k) => { const s = []; for (let t = Math.ceil(lo / k) * k; t <= hi + 1e-9; t += k) s.push(+t.toFixed(6)); return s; };
/** passo "redondo" (1, 2 ou 5 × 10^n) para ter cerca de `alvo` marcas entre lo e hi */
const passo = (lo, hi, alvo = 5) => { const r = (hi - lo) / alvo || 1, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; };
/** eixo com limites arredondados: { a, b, t } (início, fim, marcas). `justo` arredonda a 1/4 do passo */
function eixo(lo, hi, alvo = 5, justo = false) {
  if (hi - lo < 1e-9) hi = lo + 1;
  const s = passo(lo, hi, alvo), f = justo ? s / 4 : s;
  const a = Math.floor(lo / f) * f, b = Math.ceil(hi / f) * f, t = [];
  for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) t.push(+v.toFixed(6));
  return { a, b, t };
}
/** meses que levam rótulo num eixo de tempo estreito: só jan e jul */
const rotuloDeMes = p => /-(01|07)$/.test(p);

// ---------- rótulos e cores ----------
/** afasta para cima rótulos de texto que se encostam (lista de { el, x, y }, na ordem de prioridade) */
function empilharRotulos(rotulos, largura = 46, altura = 12) {
  const postos = [];
  rotulos.forEach(r => {
    let y = r.y;
    while (postos.some(q => Math.abs(q.x - r.x) < largura && Math.abs(q.y - y) < altura)) y -= altura;
    r.el.setAttribute("y", y);
    postos.push({ x: r.x, y });
  });
}
/** fundo divergente para erros: azul acima de zero, vermelho abaixo, mais forte quanto maior |e| / escala */
const fundoErro = (e, escala) => {
  const f = Math.round(Math.min(1, Math.abs(e) / escala) * 70);
  return `color-mix(in srgb, ${e >= 0 ? "var(--accent)" : "var(--v1)"} ${f}%, var(--vazio))`;
};


  const E = DADOS_ENA;
  const HOJE = E.rodadas[E.rodadas.length - 1], ONTEM = E.rodadas[E.rodadas.length - 2];
  const MODELOS = Object.keys(E.produtos), SUBS = Object.keys(E.subsistemas);
  const CENTRO = { AIFS: "ec", AIFSENS_media: "ec", ECENS_media: "ec", ECENS_m00: "ec", GFS: "noaa", GEFS_media: "noaa", GEFS_m00: "noaa", AIGEFS_media: "noaa" };
  const CURTO = { AIFS: "AIFS", AIFSENS_media: "AIFS ENS", AIGEFS_media: "AIGEFS", ECENS_media: "ECMWF ENS", ECENS_m00: "ECMWF ctrl", GEFS_media: "GEFS", GEFS_m00: "GEFS ctrl", GFS: "GFS" };
  const corMod = p => `var(--mod-${MODELOS.indexOf(p) + 1})`;
  const JANS = [[1, 5], [6, 10], [11, 15]];
  const ROT_JAN = ["Penta 1", "Penta 2", "D+11 ao fim"];

  // ---------- datas ----------
  const somaDias = (s, k) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
  const difDias = (a, b) => Math.round((new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 864e5);
  const diaMes = s => dataBr(s).slice(0, 5);
  const nomeRodada = r => (r === HOJE ? "hoje" : difDias(HOJE, r) === 1 ? "ontem" : dataBr(r));
  const marcarAbas = (id, v) => document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
  function aoClicarAba(id, f) { document.getElementById(id).addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) f(b.dataset.v); }); }

  // ---------- acesso aos dados ----------
  const nomeDe = (nivel, nome) => nivel === "subsistema" ? E.subsistemas[nome] : E.nomes_ree[nome];
  function rodadaDe(p, ate) { const rs = Object.keys(E.previsao.subsistema[p] || {}).filter(r => r <= ate).sort(); return rs.length ? rs[rs.length - 1] : null; }
  /** ENA prevista (MWmed) pela rodada `rod` para o dia `d`: o vetor começa em D−1 (antecedência = d − rodada) */
  function prevDia(nivel, p, rod, nome, d) { const v = E.previsao[nivel]?.[p]?.[rod]?.v[nome]; return v ? v[difDias(d, rod) + 1] ?? null : null; }
  /** último dia-alvo coberto pela rodada */
  function ultimoAlvo(p, rod) { const v = E.previsao.subsistema[p]?.[rod]?.v.SUDESTE; return v ? somaDias(rod, v.length - 2) : null; }
  const real = (nivel, nome, d) => E.realizado[nivel]?.[nome]?.[d] ?? null;
  const mltDe = (nome, d) => E.mlt[nome]?.[d.slice(0, 7)] ?? null;
  /** converte MWmed para a unidade escolhida (MWmed ou % da MLT do mês do dia) */
  const conv = (v, nome, d) => { if (v == null) return null; if (est.un === "mw") return v; const m = mltDe(nome, d); return m ? 100 * v / m : null; };
  const fmt = v => est.un === "mw" ? `${n(v)} MWmed` : `${n(v)}% MLT`;
  const fmtD = v => est.un === "mw" ? `${sn(v)} MWmed` : `${sn(v)} p.p.`;
  const unid = () => est.un === "mw" ? "MWmed" : "% da MLT";
  /** fim da janela k para o modelo p: na 3ª, o último dia que a rodada de hoje (e, na variação, a comparada) alcança */
  function fimJanela(p, k, comVar) {
    const [a, b] = JANS[k]; if (k < 2) return b;
    let fim = Math.min(b, difDias(ultimoAlvo(p, rodadaDe(p, HOJE)) ?? HOJE, HOJE));
    if (comVar) { const rc = rodadaDe(p, est.comp); if (rc) fim = Math.min(fim, difDias(ultimoAlvo(p, rc), HOJE)); }
    return fim >= a ? fim : null;
  }
  /** média da ENA prevista nos dias-alvo HOJE+a … HOJE+b (na unidade escolhida); null se faltar algum dia */
  function media(nivel, p, rod, nome, a, b) {
    if (!rod || b == null) return null;
    let s = 0;
    for (let i = a; i <= b; i++) { const d = somaDias(HOJE, i), v = conv(prevDia(nivel, p, rod, nome, d), nome, d); if (v == null) return null; s += v; }
    return s / (b - a + 1);
  }

  // modelo inicial: menor erro em D+5 no Sudeste/CO nos 12 meses (fora da amostra por rodada)
  const REF0 = E.acerto.filter(x => x.estacao === "todas" && x.nome === "SUDESTE" && x.k === 5).sort((x, y) => x.eam - y.eam)[0]?.produto ?? "ECENS_media";
  const est = { ref: REF0, sel: [REF0], vis: "mod", nrod: 7, comp: ONTEM, un: "mw", nivel: "subsistema", jan: 0, modo: "var", estacao: "todas", anc: "nao" };

  function topo() {
    document.getElementById("meta").innerHTML = `<span>Rodada 00Z de ${dataBr(HOJE)}</span><span>${MODELOS.length} modelos</span>` +
      `<span>Realizada: ONS até ${dataBr(E.ult_ons)}</span><span class="atualizado">Gerado em ${dataHoraBr(E.gerado)}</span>`;
    document.getElementById("proposta").innerHTML = `<b>Proposta para avaliação.</b> A ENA por modelo foi baixada até a rodada de ${dataBr(HOJE)}
      (a chuva da página principal vai até 12/11); por isso “hoje” aqui é ${dataBr(HOJE)} e “ontem”, ${dataBr(ONTEM)}. Na operação, as duas páginas usam a mesma rodada.`;
    const s = document.getElementById("comp");
    s.innerHTML = E.rodadas.slice(0, -1).reverse().map(r => `<option value="${r}">${dataBr(r)}${r === ONTEM ? " (ontem)" : ""}</option>`).join("");
    s.value = est.comp; s.onchange = () => { est.comp = s.value; tudo(); };
    aoClicarAba("un", v => { est.un = v; tudo(); });
    aoClicarAba("vis", v => { est.vis = v; paineis(); });
    const nr = document.getElementById("nrod"), nmax = E.rodadas.length;
    nr.innerHTML = [3, 5, 7, 10, 15].filter(k => k <= nmax).map(k => `<option value="${k}">últimas ${k}</option>`).join("");
    est.nrod = Math.min(est.nrod, nmax); nr.value = est.nrod; nr.onchange = () => { est.nrod = +nr.value; paineis(); };
    aoClicarAba("nivel", v => { est.nivel = v; tabela(); });
    aoClicarAba("jan", v => { est.jan = +v; tabela(); });
    aoClicarAba("modo", v => { est.modo = v; tabela(); });
    aoClicarAba("estacao", v => { est.estacao = v; acerto(); });
    aoClicarAba("anc", v => { est.anc = v; acerto(); });
    const mk = p => `<button type="button" data-v="${p}"><i class="bola" style="background:${corMod(p)}"></i>${E.produtos[p]}</button>`;
    const box = document.getElementById("lista-mod");
    box.innerHTML = `<div class="grupo">ECMWF</div>` + MODELOS.filter(p => CENTRO[p] === "ec").map(mk).join("") +
      `<div class="grupo">NOAA</div>` + MODELOS.filter(p => CENTRO[p] === "noaa").map(mk).join("");
    // clique: só este modelo; Ctrl/⌘ (ou Shift) + clique: soma ou tira da seleção (fica ao menos um). Na evolução, um modelo só.
    box.onclick = ev => {
      const b = ev.target.closest("button"); if (!b) return;
      const p = b.dataset.v, soma = (ev.ctrlKey || ev.metaKey || ev.shiftKey) && est.vis !== "evo";
      if (!soma) est.sel = [p];
      else if (!est.sel.includes(p)) est.sel = [...est.sel, p];
      else if (est.sel.length > 1) est.sel = est.sel.filter(q => q !== p);
      est.ref = est.sel.includes(est.ref) && soma ? est.ref : est.sel[0];
      tudo();
    };
    box.title = "Ctrl (ou ⌘) + clique para comparar mais de um modelo";
    document.getElementById("aviso").innerHTML = `<span>ENA prevista: arquivos <code>Arquivos/ENA</code> da Tempo OK (variante da chuva prevista), rodada 00Z, em MWmed;
      a gravação chega entre ~04h45 e ~06h10 (F046). O valor inicial (D−1) é uma estimativa da própria Tempo OK, igual em todos os modelos, e não é a ENA do ONS (F048).
      Realizada: ENA bruta diária do ONS (dados abertos), publicada até D−2 na manhã de D. MLT mensal dos próprios arquivos da Tempo OK.
      REEs agrupadas no submercado pela configuração do NEWAVE (soma das REEs = submercado; no Sudeste/CO, +0,2%). Detalhe em <a href="#chu/metodologia">Metodologia</a>.</span>`;
  }

  // ---------- 1. pequenos múltiplos por submercado ----------
  function caminho(xs, ys, x, y) {
    let d = "", aberto = false;
    xs.forEach((t, i) => { if (ys[i] == null) { aberto = false; return; } d += (aberto ? "L" : "M") + x(t).toFixed(1) + "," + y(ys[i]).toFixed(1); aberto = true; });
    return d;
  }
  /** série diária de uma rodada (na unidade escolhida), de D−1 da rodada em diante */
  const serieRodada = (p, rod, nome, dias) => dias.map(d => !rod || d < somaDias(rod, -1) ? null : conv(prevDia("subsistema", p, rod, nome, d), nome, d));
  /** últimas N rodadas do modelo (a de hoje por último) */
  const rodadasEvo = p => E.rodadas.filter(r => E.previsao.subsistema[p]?.[r]).slice(-est.nrod);
  /** cor da rodada na evolução: mesma matiz, da mais antiga (clara) à de hoje (cheia) */
  const corEvo = (i, tot) => tot < 2 ? "var(--accent)" : `color-mix(in srgb, var(--accent) ${Math.round(22 + 78 * i / (tot - 1))}%, var(--vazio))`;

  function paineis() {
    const evo = est.vis === "evo";
    marcarAbas("un", est.un); marcarAbas("vis", est.vis);
    document.querySelectorAll("#lista-mod button").forEach(b => b.setAttribute("aria-pressed", String(evo ? b.dataset.v === est.ref : est.sel.includes(b.dataset.v))));
    document.getElementById("lab-comp").hidden = evo; document.getElementById("lab-nrod").hidden = !evo;
    document.getElementById("legenda-mod").hidden = evo; document.getElementById("legenda-evo").hidden = !evo;
    document.querySelector("main").style.setProperty("--cor-destaque", est.sel.length > 1 ? "var(--ink-2)" : corMod(est.ref));
    const sel = evo ? [est.ref] : est.sel, rods = evo ? rodadasEvo(est.ref) : [];
    document.getElementById("tt-sub").textContent = evo
      ? `ENA diária (${unid()}) · ${E.produtos[est.ref]}: as ${rods.length} últimas rodadas, de ${dataBr(rods[0])} a ${dataBr(HOJE)}, contra a realizada`
      : `ENA diária (${unid()}), 20 dias de realizado e a previsão até D+14 · ${sel.length > 1 ? `${sel.length} modelos selecionados` : `destaque ${E.produtos[est.ref]}`}, hoje contra ${nomeRodada(est.comp)}`;
    const ini = somaDias(HOJE, -20), fim = somaDias(HOJE, 14), dias = [];
    for (let d = ini; d <= fim; d = somaDias(d, 1)) dias.push(d);
    const box = document.getElementById("paineis"); box.replaceChildren();
    for (const nome of SUBS) {
      const ons = dias.map(d => conv(real("subsistema", nome, d), nome, d));
      const hoje = Object.fromEntries(MODELOS.map(p => [p, dias.map(d => d < somaDias(HOJE, -1) ? null : conv(prevDia("subsistema", p, rodadaDe(p, HOJE), nome, d), nome, d))]));
      const comp = Object.fromEntries(sel.map(p => [p, serieRodada(p, rodadaDe(p, est.comp), nome, dias)]));
      const evoS = rods.map(r => serieRodada(est.ref, r, nome, dias));
      const todos = (evo ? [...ons, ...evoS.flat()] : [...ons, ...Object.values(comp).flat(), ...Object.values(hoje).flat()]).filter(v => v != null);
      const e = eixo(Math.min(...todos), Math.max(...todos), 4, true);
      const w = 460, h = 200, mg = { l: 50, r: sel.length > 1 && !evo ? 62 : 8, t: 8, b: 20 };
      const x = d => mg.l + (w - mg.l - mg.r) * difDias(d, ini) / (dias.length - 1), y = v => mg.t + (h - mg.t - mg.b) * (e.b - v) / (e.b - e.a);
      const card = document.createElement("div"); card.className = "mini";
      card.innerHTML = `<div class="ttl"><b>${E.subsistemas[nome]}</b><span class="res">${resumoPainel(nome, sel, rods)}</span></div>`;
      const svg = S(card, "svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": `ENA diária do ${E.subsistemas[nome]}` });
      e.t.forEach(t => { S(svg, "line", { x1: mg.l, x2: w - mg.r, y1: y(t), y2: y(t), stroke: "var(--rule)" }); S(svg, "text", { x: mg.l - 6, y: y(t) + 3.5, "text-anchor": "end" }, n(t)); });
      dias.forEach(d => { if (difDias(d, HOJE) % 5 === 0) S(svg, "text", { x: x(d), y: h - 4, "text-anchor": "middle" }, diaMes(d)); });
      S(svg, "line", { x1: x(HOJE), x2: x(HOJE), y1: mg.t, y2: h - mg.b, stroke: "var(--ink-3)", "stroke-dasharray": "3 3" });
      if (evo) {
        // rodadas da mais antiga para a de hoje (a de hoje por cima)
        evoS.forEach((s, i) => {
          const ultima = i === evoS.length - 1;
          S(svg, "path", { d: caminho(dias, s, x, y), fill: "none", stroke: corEvo(i, evoS.length), "stroke-width": ultima ? 2.4 : 1.4 });
          const i0 = dias.indexOf(somaDias(rods[i], -1));
          if (i0 >= 0 && s[i0] != null) S(svg, "circle", { cx: x(dias[i0]), cy: y(s[i0]), r: 2.6, fill: "var(--surface)", stroke: corEvo(i, evoS.length), "stroke-width": 1.3 });
        });
        S(svg, "path", { d: caminho(dias, ons, x, y), fill: "none", stroke: "var(--ink)", "stroke-width": 2 });
      } else {
        // faixa entre os modelos (hoje)
        const fx = dias.filter(d => d >= HOJE).map(d => { const vs = MODELOS.map(p => hoje[p][dias.indexOf(d)]).filter(v => v != null); return vs.length > 1 ? [d, Math.min(...vs), Math.max(...vs)] : null; }).filter(Boolean);
        if (fx.length > 1) S(svg, "path", { d: "M" + fx.map(([d, lo]) => `${x(d).toFixed(1)},${y(lo).toFixed(1)}`).join("L") + "L" + fx.slice().reverse().map(([d, , hi]) => `${x(d).toFixed(1)},${y(hi).toFixed(1)}`).join("L") + "Z", fill: "var(--vazio)" });
        for (const p of MODELOS) if (!sel.includes(p)) S(svg, "path", { d: caminho(dias, hoje[p], x, y), fill: "none", stroke: "var(--ink-3)", "stroke-width": 1, opacity: 0.55 });
        for (const p of sel) S(svg, "path", { d: caminho(dias, comp[p], x, y), fill: "none", stroke: corMod(p), "stroke-width": 1.6, "stroke-dasharray": "4 3", opacity: 0.85 });
        for (const p of sel) S(svg, "path", { d: caminho(dias, hoje[p], x, y), fill: "none", stroke: corMod(p), "stroke-width": 2.2 });
        S(svg, "path", { d: caminho(dias, ons, x, y), fill: "none", stroke: "var(--ink)", "stroke-width": 2 });
        const iD = dias.indexOf(somaDias(HOJE, -1)), vIni = hoje[est.ref][iD];
        if (vIni != null) S(svg, "circle", { cx: x(dias[iD]), cy: y(vIni), r: 3.5, fill: "var(--surface)", stroke: "var(--ink)", "stroke-width": 1.5 });
        // com mais de um modelo, nome no fim de cada linha (a cor não basta: há pares de cor parecidos na paleta)
        if (sel.length > 1) {
          const rot = sel.map(p => { const i = hoje[p].findLastIndex(v => v != null); return i < 0 ? null : { el: S(svg, "text", { x: x(dias[i]) + 4, y: y(hoje[p][i]) + 3.5, class: "forte" }, CURTO[p]), x: x(dias[i]), y: y(hoje[p][i]) + 3.5 }; }).filter(Boolean);
          empilharRotulos(rot.sort((a, b) => b.y - a.y), 60, 11);
        }
      }
      if (!evo && sel.length === 1) {  // [hub] valores escritos no fim da curva
        const ip = hoje[est.ref].findLastIndex(v => v != null), io = ons.findLastIndex(v => v != null);
        if (ip >= 0) S(svg, "text", { x: x(dias[ip]) - 2, y: y(hoje[est.ref][ip]) - 7, "text-anchor": "end", class: "forte chu-rot" }, n(hoje[est.ref][ip]));
        if (io >= 0) S(svg, "text", { x: x(dias[io]) - 2, y: y(ons[io]) - 7, "text-anchor": "end", class: "chu-rot" }, n(ons[io]));
      }
      // cruz e tooltip por dia
      const cruz = S(svg, "line", { class: "cruz", y1: mg.t, y2: h - mg.b, visibility: "hidden" });
      const passoX = (w - mg.l - mg.r) / (dias.length - 1);
      dias.forEach((d, i) => {
        const alvo = S(svg, "rect", { class: "alvo", x: x(d) - passoX / 2, y: mg.t, width: passoX, height: h - mg.t - mg.b });
        alvo.addEventListener("pointerenter", () => { cruz.setAttribute("x1", x(d)); cruz.setAttribute("x2", x(d)); cruz.setAttribute("visibility", "visible"); });
        alvo.addEventListener("pointerleave", () => cruz.setAttribute("visibility", "hidden"));
        dicaEm(alvo, () => evo ? dicaEvo(nome, d, i, ons, evoS, rods) : dicaDia(nome, d, i, ons, hoje, comp, sel));
      });
      box.appendChild(card);
    }
    document.getElementById("leg-sub").textContent = evo
      ? `Cada linha é uma rodada do ${E.produtos[est.ref]}, começando no seu valor inicial (D−1 daquela rodada); a de cor cheia e mais grossa é a de hoje. No cabeçalho, a Penta 1 de hoje contra a da rodada mais antiga que já a cobria inteira. Mostra como a previsão para os mesmos dias foi se ajustando e onde ela passou a encostar na realizada (ONS até ${dataBr(E.ult_ons)}). ` +
        "Na lista, clique em outro modelo para trocar. Escala própria em cada painel."
      : `Linha tracejada vertical: data da rodada (D). Antes dela, a ENA do ONS (até ${dataBr(E.ult_ons)}, D−2) e o valor inicial da Tempo OK em D−1; depois, a previsão de cada modelo. ` +
        `Clique num modelo na lista para destacá-lo; com Ctrl (ou ⌘) clicado, soma ou tira modelos da seleção. Penta 1 = média de D+1 a D+5. Escala própria em cada painel (os submercados diferem em até 30 vezes)` +
        (est.un === "mlt" ? "; % da MLT do mês de cada dia." : ".");
  }
  function resumoPainel(nome, sel, rods) {
    if (est.vis === "evo") {
      // rodada mais antiga que cobre a Penta 1 inteira (as muito antigas não chegam a D+5 de hoje)
      const h = media("subsistema", est.ref, rods[rods.length - 1], nome, 1, 5);
      const r0 = rods.find(r => media("subsistema", est.ref, r, nome, 1, 5) != null);
      return `Penta 1 hoje: ${fmt(h)}` + (r0 && r0 !== HOJE ? ` · na rodada de ${dataBr(r0)}: ${fmt(media("subsistema", est.ref, r0, nome, 1, 5))}` : "");
    }
    if (sel.length > 1) return "Penta 1: " + sel.map(p => { const h = media("subsistema", p, rodadaDe(p, HOJE), nome, 1, 5), c = media("subsistema", p, rodadaDe(p, est.comp), nome, 1, 5); return `${CURTO[p]} ${n(h)} (${h != null && c != null ? sn(h - c) : "—"})`; }).join(" · ");
    const p = est.ref, h = media("subsistema", p, rodadaDe(p, HOJE), nome, 1, 5), c = media("subsistema", p, rodadaDe(p, est.comp), nome, 1, 5);
    return `Penta 1: ${fmt(h)} · ${h != null && c != null ? fmtD(h - c) : "—"} contra ${nomeRodada(est.comp)}`;
  }
  const rotDia = d => { const k = difDias(d, HOJE); return k === 0 ? "D" : k > 0 ? `D+${k}` : `D−${-k}`; };
  function dicaDia(nome, d, i, ons, hoje, comp, sel) {
    let t = `<b>${E.subsistemas[nome]}</b> · ${dataBr(d)} (${rotDia(d)})`;
    if (ons[i] != null) t += `<br>ONS: ${fmt(ons[i])}`;
    const linhas = MODELOS.filter(p => hoje[p][i] != null).sort((p, q) => hoje[q][i] - hoje[p][i]);
    if (!linhas.length) return t + (ons[i] == null ? "<br>sem dado" : "");
    if (difDias(d, HOJE) === -1) return t + `<br>Valor inicial da Tempo OK: ${fmt(hoje[linhas[0]][i])}` + (ons[i] == null ? " (ONS ainda não publicado)" : "");
    t += `<br>hoje · ${nomeRodada(est.comp)} (só os selecionados)<table>` + linhas.map(p => {
      const s = sel.includes(p), c = s ? comp[p][i] : null;
      return `<tr><td>${s ? "<b>" + CURTO[p] + "</b>" : CURTO[p]}</td><td class="v">${n(hoje[p][i])}</td><td class="v">${c != null ? n(c) + " (" + sn(hoje[p][i] - c) + ")" : ""}</td></tr>`;
    }).join("") + "</table>";
    return t;
  }
  function dicaEvo(nome, d, i, ons, evoS, rods) {
    let t = `<b>${E.subsistemas[nome]}</b> · ${dataBr(d)} (${rotDia(d)}) · ${E.produtos[est.ref]}`;
    if (ons[i] != null) t += `<br>ONS: ${fmt(ons[i])}`;
    const ls = rods.map((r, j) => [r, evoS[j][i]]).filter(([, v]) => v != null).reverse();
    if (!ls.length) return t + (ons[i] == null ? "<br>sem dado" : "");
    return t + "<table>" + ls.map(([r, v]) => `<tr><td>rodada ${dataBr(r)}${r === HOJE ? " (hoje)" : ""}</td><td class="v">${n(v)}</td><td class="v">${difDias(d, r) >= 0 ? "D+" + difDias(d, r) : "inicial"}</td></tr>`).join("") + "</table>";
  }

  // ---------- 2. tabela de variação por pêntada ----------
  function tabela() {
    marcarAbas("nivel", est.nivel); marcarAbas("jan", String(est.jan)); marcarAbas("modo", est.modo);
    const k = est.jan, [a] = JANS[k], comVar = est.modo === "var";
    const linhas = [];
    for (const sub of SUBS) {
      linhas.push({ nivel: "subsistema", nome: sub, total: true });
      if (est.nivel === "ree") E.rees[sub].forEach(r => linhas.push({ nivel: "ree", nome: r }));
    }
    const val = (l, p) => {
      const b = fimJanela(p, k, comVar), h = media(l.nivel, p, rodadaDe(p, HOJE), l.nome, a, b);
      const c = media(l.nivel, p, rodadaDe(p, est.comp), l.nome, a, b);
      return { h, c, d: h != null && c != null ? h - c : null, rel: h != null && c ? (h - c) / Math.abs(c) : null, b };
    };
    const onsMedia = l => { const vs = []; for (let i = 0; i < 7; i++) { const d = somaDias(E.ult_ons, -i), v = conv(real(l.nivel, l.nome, d), l.nome, d); if (v != null) vs.push(v); } return vs.length ? vs.reduce((s, v) => s + v, 0) / vs.length : null; };
    let html = `<thead><tr><th>${est.nivel === "ree" ? "Submercado e REE" : "Submercado"}</th><th class="mod">ONS<br>últimos 7 dias</th>` +
      MODELOS.map(p => `<th class="mod${est.sel.includes(p) ? " ref" : ""}" style="--cor-col:${corMod(p)}">${CURTO[p]}</th>`).join("") + `<th class="mod">Faixa<br>(máx − mín)</th>${comVar ? `<th class="mod">▲ ▼</th>` : ""}</tr></thead><tbody>`;
    for (const l of linhas) {
      const vs = Object.fromEntries(MODELOS.map(p => [p, val(l, p)])), nm = nomeDe(l.nivel, l.nome), on = onsMedia(l);
      html += `<tr class="${l.total ? "total" : "ree"}"><td>${nm}</td><td class="cel ons" title="Média da ENA do ONS nos 7 dias até ${dataBr(E.ult_ons)}">${n(on)}</td>`;
      for (const p of MODELOS) {
        const v = vs[p], dica = `${nm} · ${E.produtos[p]}, D+${a} a D+${v.b ?? "—"}: hoje ${fmt(v.h)}; ${nomeRodada(est.comp)} ${fmt(v.c)}` + (v.d != null ? ` (${fmtD(v.d)}; ${sn(100 * v.rel, 1)}%)` : "");
        const fundo = comVar && v.rel != null ? fundoErro(v.rel, 0.15) : "transparent";
        html += `<td class="cel${est.sel.includes(p) ? " ref" : ""}" style="background:${fundo};--cor-col:${corMod(p)}" data-dica="${dica}">${comVar ? sn(v.d) : n(v.h)}</td>`;
      }
      const hs = MODELOS.map(p => vs[p].h).filter(v => v != null), ds = MODELOS.map(p => vs[p].rel).filter(v => v != null);
      html += `<td class="cel">${hs.length > 1 ? n(Math.max(...hs) - Math.min(...hs)) : "—"}</td>` +
        (comVar ? `<td class="cel">${ds.filter(r => r > 0.01).length}  ${ds.filter(r => r < -0.01).length}</td>` : "") + "</tr>";
    }
    const t = document.getElementById("tab-var"); t.innerHTML = html + "</tbody>";
    t.querySelectorAll("td[data-dica]").forEach(td => dicaEm(td, td.dataset.dica));
    const fimTxt = k < 2 ? `D+${JANS[k][1]}` : "o último dia que cada modelo alcança";
    document.getElementById("tt-var").textContent = `${ROT_JAN[k]}: média da ENA de D+${a} a ${fimTxt} (${unid()}), ` +
      (comVar ? `rodada de hoje menos a de ${nomeRodada(est.comp)}, nos mesmos dias` : "rodada de hoje");
    document.getElementById("leg-var").textContent = (comVar ? "Azul: mais ENA prevista que antes; vermelho: menos (cor pela variação relativa, cheia a partir de ±15%). ▲ ▼ = quantos modelos subiram e quantos desceram mais de 1%. " : "") +
      "Colunas marcadas: modelos selecionados (na cor de cada um). ONS = média dos 7 últimos dias publicados, como referência do nível atual. " +
      `D+11 ao fim: até D+13 nos modelos do ECMWF e D+14 nos da NOAA${comVar ? " (um dia a menos na variação, porque a rodada anterior alcança um dia antes)" : ""}. Passe o mouse para ver os dois valores.`;
  }

  // ---------- 3. erro por submercado e antecedência ----------
  function acerto() {
    marcarAbas("estacao", est.estacao); marcarAbas("anc", est.anc);
    const campo = est.anc === "sim" ? "eam_ancorada" : "eam";
    const ks = [...new Set(E.acerto.map(r => r.k))].sort((p, q) => p - q);
    const reg = E.acerto.filter(r => r.estacao === est.estacao);
    const vmax = Math.max(...reg.flatMap(r => [r[campo], r.eam_persist]));
    const e = eixo(0, vmax, 4);
    const box = document.getElementById("paineis-ace"); box.replaceChildren();
    const selA = est.sel.filter(p => E.modelos_acerto.includes(p)), fora = est.sel.filter(p => !E.modelos_acerto.includes(p));
    for (const nome of SUBS) {
      const rs = reg.filter(r => r.nome === nome);
      const w = 460, h = 170, mg = { l: 36, r: 60, t: 10, b: 22 };
      const x = k => mg.l + (w - mg.l - mg.r) * (k - ks[0]) / (ks[ks.length - 1] - ks[0]), y = v => mg.t + (h - mg.t - mg.b) * (1 - v / e.b);
      const em5 = rs.filter(r => r.k === 5).sort((p, q) => p[campo] - q[campo]);
      const card = document.createElement("div"); card.className = "mini";
      card.innerHTML = `<div class="ttl"><b>${E.subsistemas[nome]}</b><span class="res">${em5.length ? `D+5: menor erro ${CURTO[em5[0].produto]} ${n(em5[0][campo], 1)}% · persistência ${n(em5[0].eam_persist, 1)}%` : ""}</span></div>`;
      const svg = S(card, "svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": `Erro da ENA prevista no ${E.subsistemas[nome]}` });
      e.t.forEach(t => { S(svg, "line", { x1: mg.l, x2: w - mg.r, y1: y(t), y2: y(t), stroke: "var(--rule)" }); S(svg, "text", { x: mg.l - 6, y: y(t) + 3.5, "text-anchor": "end" }, n(t) + "%"); });
      ks.forEach(k => S(svg, "text", { x: x(k), y: h - 4, "text-anchor": "middle" }, `D+${k}`));
      // persistência (igual para todos os modelos no mesmo conjunto de pares: média entre eles)
      const per = ks.map(k => { const v = rs.filter(r => r.k === k).map(r => r.eam_persist); return v.length ? v.reduce((s, z) => s + z, 0) / v.length : null; });
      S(svg, "path", { d: caminho(ks, per, x, y), fill: "none", stroke: "var(--ink)", "stroke-width": 1.6, "stroke-dasharray": "5 3" });
      const ordem = E.modelos_acerto.filter(p => !selA.includes(p)).concat(selA);
      for (const p of ordem) {
        const destaque = selA.includes(p), vs = ks.map(k => rs.find(r => r.k === k && r.produto === p)?.[campo] ?? null);
        S(svg, "path", { d: caminho(ks, vs, x, y), fill: "none", stroke: destaque ? corMod(p) : "var(--ink-3)", "stroke-width": destaque ? 2.2 : 1, opacity: destaque ? 1 : 0.55 });
        ks.forEach((k, i) => {
          if (vs[i] == null) return;
          const r = rs.find(q => q.k === k && q.produto === p);
          dicaEm(S(svg, "circle", { cx: x(k), cy: y(vs[i]), r: destaque ? 4.5 : 3, fill: destaque ? corMod(p) : "var(--ink-3)", stroke: "var(--surface)", "stroke-width": 1 }),
            `<b>${E.subsistemas[nome]}</b> · ${E.produtos[p]}, D+${k}<br>erro absoluto médio ${n(vs[i], 1)}% da ENA realizada; viés ${sn(r.vies, 1)}%` +
            `<br>persistência ${n(r.eam_persist, 1)}% · ${r.n} rodadas` + (est.anc === "sim" ? `<br>sem ancorar: ${n(r.eam, 1)}%` : `<br>ancorada no ONS: ${n(r.eam_ancorada, 1)}%`));
        });
      }
      const kf = ks[ks.length - 1];
      if (per[per.length - 1] != null) S(svg, "text", { x: x(kf) + 6, y: y(per[per.length - 1]) + 3.5 }, "persist.");
      const rotA = selA.map(p => { const v = rs.find(r => r.k === kf && r.produto === p)?.[campo]; return v == null ? null : { el: S(svg, "text", { x: x(kf) + 6, y: y(v) + 3.5, class: "forte" }, CURTO[p]), x: x(kf), y: y(v) + 3.5 }; }).filter(Boolean);
      empilharRotulos(rotA.sort((a, b) => b.y - a.y), 60, 11);
      box.appendChild(card);
    }
    const am = E.amostra_acerto;
    document.getElementById("tt-ace").textContent = `Erro absoluto médio em % da ENA realizada, por antecedência · rodadas de ${dataBr(am.inicio)} a ${dataBr(am.fim)}` +
      (selA.length ? ` · ${selA.length > 1 ? "selecionados" : "destaque"} ${selA.map(p => E.produtos[p]).join(", ")}` : "") + (fora.length ? ` · ${fora.map(p => E.produtos[p]).join(", ")} sem 12 meses de ENA (fora deste gráfico)` : "");
    document.getElementById("leg-ace").textContent = "Fora da amostra por rodada: cada previsão contra a ENA do ONS posterior a ela. Persistência = repetir a ENA do ONS de D−2, o último dia publicado com certeza na manhã de D. " +
      "Ancorada no ONS = previsão multiplicada pela razão ONS ÷ valor inicial da rodada anterior (só dados publicados até D; F050): reduz o erro no Nordeste e piora um pouco os demais. " +
      "Mesma escala nos quatro painéis. Uma estação úmida só (2025/26), mais seca que a normal: ranking ainda instável.";
  }

  function tudo() { paineis(); tabela(); acerto(); }
  topo(); tudo();

  return { pegar: nm => eval(nm) };
};
window.CHU_PAGINAS["modelos"] = function (el) {
  el.innerHTML = "\n  \n\n  <div class=\"meta\" id=\"meta\"></div>\n\n  <div class=\"controles\" aria-label=\"Sele\u00e7\u00e3o\">\n    <div class=\"abas\" id=\"abas-per\" role=\"group\" aria-label=\"Per\u00edodo\"></div>\n    <label>Bacias <select id=\"sel-bac\"></select></label>\n  </div>\n  <p class=\"sub\" id=\"sub-am\"></p>\n\n  <section aria-labelledby=\"s-hor\">\n    <h2 id=\"s-hor\">Modelo de Menor Erro em Cada Horizonte</h2>\n    <div class=\"bloco\">\n      <div class=\"rolagem\"><table id=\"tab-hor\"></table></div>\n      <p class=\"leg\">Erro absoluto m\u00e9dio da chuva acumulada no horizonte (mm), m\u00e9dia das bacias selecionadas. D+1, D+1 a D+3 e D+1 a D+5 acumulam desde\n        o dia seguinte; depois, blocos de 5 dias. Diferen\u00e7a = erro do 2\u00ba menos o do 1\u00ba, nas mesmas rodadas; intervalo de 90%. Se cruza zero, empatam.</p>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\">Erro por janela de 5 dias (mm)</div>\n      <div class=\"rolagem\"><table id=\"tab-jan\"></table></div>\n      <p class=\"leg\">Menor \u00e9 melhor; em negrito, o melhor de cada janela; ao lado, o intervalo de 90%. Vi\u00e9s positivo: prev\u00ea mais chuva que o MERGE.\n        <b>Passe o mouse no vi\u00e9s</b> para ver o vi\u00e9s de cada bacia. \u201c\u2014\u201d em D+11 a D+15: AIFS, ECMWF ENS e AIFS ENS t\u00eam 14 dias e n\u00e3o completam o bloco.</p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-lon\">\n    <h2 id=\"s-lon\">Horizonte Longo: Semanas 3 a 6</h2>\n    <div class=\"bloco\">\n      <div class=\"ttl\">Erro da chuva acumulada na semana (mm) e quanto o modelo erra menos que a chuva normal</div>\n      <div class=\"rolagem\"><table id=\"tab-lon\"></table></div>\n      <p class=\"leg\">\u201cChuva normal\u201d = climatologia: a m\u00e9dia de 2000 a 2024 de cada bacia naquela \u00e9poca do ano, usada como previs\u00e3o sem modelo.\n        Ganho = 1 \u2212 erro do modelo \u00f7 erro da chuva normal: acima de zero, o modelo sabe mais que a m\u00e9dia hist\u00f3rica; abaixo, olhar para ele \u00e9 olhar para ru\u00eddo.\n        Sem Alto e Baixo Teles Pires (sem hist\u00f3rico). GEFS 35 dias vai at\u00e9 D+34; CFS, at\u00e9 D+42.</p>\n    </div>\n    <div class=\"bloco\">\n      <div class=\"ttl\">Acerto do sinal: o modelo previu acima (ou abaixo) da chuva normal e choveu acima (ou abaixo)?</div>\n      <div class=\"rolagem\"><table id=\"tab-sinal\"></table></div>\n      <p class=\"leg\">Porcentagem de acertos do sinal da anomalia por bacia e semana; ignora os casos em que choveu a menos de 10% da chuva normal. 50% = cara ou coroa.</p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-pla\">\n    <h2 id=\"s-pla\">Placar Dia a Dia</h2>\n    <div class=\"bloco\">\n      <div class=\"barra-abas\">\n        <div class=\"ttl\" id=\"tt-pla\"></div>\n        <div class=\"abas\" id=\"abas-pla\" role=\"group\" aria-label=\"Horizonte do placar\">\n          <button type=\"button\" data-v=\"D+1\" aria-pressed=\"true\">D+1</button>\n          <button type=\"button\" data-v=\"D+1 a D+3\">D+1 a D+3</button>\n          <button type=\"button\" data-v=\"D+1 a D+5\">D+1 a D+5</button>\n          <button type=\"button\" data-v=\"D+1 a D+14\">D+1 a D+14</button>\n        </div>\n      </div>\n      <div class=\"rolagem\"><table id=\"tab-pla\"></table></div>\n      <p class=\"leg\">Cada coluna \u00e9 o \u00faltimo dia do horizonte (em D+1, o pr\u00f3prio dia previsto na v\u00e9spera). Erro m\u00e9dio das bacias selecionadas (mm).\n        Destaque: o menor erro do dia. Linha \u201cchuva\u201d: o que choveu no horizonte, para dar contexto (per\u00edodo seco = todos acertam). * MERGE preliminar.</p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-evo\">\n    <h2 id=\"s-evo\">Evolu\u00e7\u00e3o do Erro ao Longo do Ano</h2>\n    <div class=\"bloco\">\n      <div class=\"barra-abas\">\n        <div class=\"ttl\">M\u00e9dia m\u00f3vel de 30 rodadas do erro absoluto (mm), bacias selecionadas</div>\n        <div class=\"abas\" id=\"abas-evo\" role=\"group\" aria-label=\"Modelo em destaque\"></div>\n      </div>\n      <div class=\"evo\"><div class=\"ttl\">D+1</div><svg id=\"g-evo-1\" viewBox=\"0 0 1040 220\" role=\"img\" aria-label=\"Evolu\u00e7\u00e3o do erro em D+1\"></svg></div>\n      <div class=\"evo\"><div class=\"ttl\">D+1 a D+5</div><svg id=\"g-evo-5\" viewBox=\"0 0 1040 220\" role=\"img\" aria-label=\"Evolu\u00e7\u00e3o do erro de D+1 a D+5\"></svg></div>\n      <div class=\"evo\"><div class=\"ttl\">D+6 a D+14</div><svg id=\"g-evo-14\" viewBox=\"0 0 1040 220\" role=\"img\" aria-label=\"Evolu\u00e7\u00e3o do erro de D+6 a D+14\"></svg></div>\n      <p class=\"leg\">Modelo selecionado em azul; demais em cinza; cada linha come\u00e7a quando o modelo passa a ter 30 rodadas. O erro sobe na esta\u00e7\u00e3o chuvosa\n        porque h\u00e1 mais chuva para errar: compare os modelos entre si no mesmo momento. D+6 a D+14 inclui os modelos de 14 dias.</p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-bac\">\n    <h2 id=\"s-bac\">Melhor Modelo por Bacia, de D+1 a D+5, nos 12 Meses</h2>\n    <div class=\"bloco\">\n      <div class=\"rolagem\"><table id=\"tab-bacia\"></table></div>\n      <p class=\"leg\">Modelos com hist\u00f3rico no ano todo. \u201cSeparado\u201d = o intervalo de 90% do 1\u00ba lugar n\u00e3o encosta no do 2\u00ba.</p>\n    </div>\n  </section>\n\n  <section aria-labelledby=\"s-rep\">\n    <h2 id=\"s-rep\">Representatividade das Bacias Acompanhadas</h2>\n    <p class=\"texto-ref\" id=\"txt-rep\"></p>\n    <div class=\"bloco\">\n      <div class=\"rolagem\"><table id=\"tab-rep\"></table></div>\n      <p class=\"leg\">ENA bruta m\u00e9dia 2021\u20132025 e energia armazen\u00e1vel m\u00e1xima (EARmax) das usinas de cada bacia, dados abertos do ONS. <b>Passe o mouse na bacia</b>\n        para ver as principais usinas. A ENA de uma usina usa toda a \u00e1gua que chega a ela, por isso a usina de jusante concentra a energia da chuva de montante.</p>\n    </div>\n  </section>\n\n  <div class=\"aviso\">\n    <span>Verdade: MERGE (CPTEC/INPE); os \u00faltimos ~3 dias s\u00e3o preliminares e podem mudar. Per\u00edodo de N dias = previs\u00f5es cujo horizonte terminou nos\n      \u00faltimos N dias. Per\u00edodos curtos medem quem est\u00e1 acertando neste regime de tempo, com muito ru\u00eddo; a escolha estrutural do modelo \u00e9 a dos 12 meses.\n      Erros fora da amostra; escolher o melhor olhando o passado \u00e9 sele\u00e7\u00e3o dentro da amostra. M\u00e9todo em <a href=\"#chu/metodologia\">Metodologia</a>.</span>\n  </div>\n";
/* Padrão visual Quant Energia · v1.1 · 2026-10 · graficos.js
   Funções pequenas para gráficos em SVG e textos em pt-BR, sem biblioteca. Regras de uso em GUIA.md.
   Carregar antes do script da página: <script src="../padrao/graficos.js"></script>
   A página precisa de <div class="dica" id="dica" hidden></div> para os tooltips (dicaEm). */

const NS_SVG = "http://www.w3.org/2000/svg";
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// ---------- textos ----------
/** "2026-10" → "out/26" */
const rot = p => `${MES[+p.slice(5, 7) - 1]}/${p.slice(2, 4)}`;
/** "2026-10" → "outubro de 2026" */
const rotLongo = p => `${MESL[+p.slice(5, 7) - 1]} de ${p.slice(0, 4)}`;
/** "2026-10-09…" → "09/10/26" */
const dataBr = s => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(2, 4)}`;
/** "2026-10-09T22:55:36" → "09/10/26 22:55" */
const dataHoraBr = s => dataBr(s) + (s.length > 10 ? " " + s.slice(11, 16) : "");
/** número pt-BR com c casas; vazio ou inválido → "—" */
const n = (v, c = 0) => (v == null || !isFinite(v) ? "—" : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }));
/** número com sinal (+3, −0,05, 0) */
const sn = (v, c = 0) => (v == null || !isFinite(v) ? "—" : (v > 1e-7 ? "+" : v < -1e-7 ? "−" : "") + n(Math.abs(v), c));
/** fração → "72%" */
const pct = v => (v == null || !isFinite(v) ? "—" : n(v * 100) + "%");

// ---------- SVG ----------
/** cria um elemento SVG dentro de `pai`; atributos vazios (null/undefined) são ignorados */
function S(pai, tag, at = {}, txt) {
  const e = document.createElementNS(NS_SVG, tag);
  for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]);
  if (txt != null) e.textContent = txt;
  pai.appendChild(e);
  return e;
}

/** tooltip que segue o ponteiro; `txt` pode ser HTML ou função(evento) → HTML.
 *  Fica à direita e abaixo do ponteiro; perto da borda direita ou de baixo da tela, troca de lado (v1.1). */
function dicaEm(el, txt) {
  const dica = document.getElementById("chu-dica");
  el.addEventListener("pointermove", e => {
    dica.innerHTML = typeof txt === "function" ? txt(e) : txt;
    dica.hidden = false;
    dica.style.transform = "none";
    const w = dica.offsetWidth, h = dica.offsetHeight;
    const x = e.clientX + 12 + w > innerWidth - 8 ? e.clientX - 12 - w : e.clientX + 12;
    const y = e.clientY + 12 + h > innerHeight - 8 ? e.clientY - 12 - h : e.clientY + 12;
    dica.style.left = Math.max(8, x) + "px";
    dica.style.top = Math.max(8, y) + "px";
  });
  el.addEventListener("pointerleave", () => { dica.hidden = true; });
}

// ---------- eixos ----------
/** marcas a cada `k` entre lo e hi (ex.: marcas(0, 520, 100) → 0, 100, …, 500) */
const marcas = (lo, hi, k) => { const s = []; for (let t = Math.ceil(lo / k) * k; t <= hi + 1e-9; t += k) s.push(+t.toFixed(6)); return s; };
/** passo "redondo" (1, 2 ou 5 × 10^n) para ter cerca de `alvo` marcas entre lo e hi */
const passo = (lo, hi, alvo = 5) => { const r = (hi - lo) / alvo || 1, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; };
/** eixo com limites arredondados: { a, b, t } (início, fim, marcas). `justo` arredonda a 1/4 do passo */
function eixo(lo, hi, alvo = 5, justo = false) {
  if (hi - lo < 1e-9) hi = lo + 1;
  const s = passo(lo, hi, alvo), f = justo ? s / 4 : s;
  const a = Math.floor(lo / f) * f, b = Math.ceil(hi / f) * f, t = [];
  for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) t.push(+v.toFixed(6));
  return { a, b, t };
}
/** meses que levam rótulo num eixo de tempo estreito: só jan e jul */
const rotuloDeMes = p => /-(01|07)$/.test(p);

// ---------- rótulos e cores ----------
/** afasta para cima rótulos de texto que se encostam (lista de { el, x, y }, na ordem de prioridade) */
function empilharRotulos(rotulos, largura = 46, altura = 12) {
  const postos = [];
  rotulos.forEach(r => {
    let y = r.y;
    while (postos.some(q => Math.abs(q.x - r.x) < largura && Math.abs(q.y - y) < altura)) y -= altura;
    r.el.setAttribute("y", y);
    postos.push({ x: r.x, y });
  });
}
/** fundo divergente para erros: azul acima de zero, vermelho abaixo, mais forte quanto maior |e| / escala */
const fundoErro = (e, escala) => {
  const f = Math.round(Math.min(1, Math.abs(e) / escala) * 70);
  return `color-mix(in srgb, ${e >= 0 ? "var(--accent)" : "var(--v1)"} ${f}%, var(--vazio))`;
};

/* Funções comuns às páginas de chuva (index.html: morning call; modelos.html: assertividade).
   Carregar depois de ../padrao/graficos.js e dados.js. */
const D = DADOS;
const BAC = Object.fromEntries(D.bacias.map(b => [b.id, b]));
const HOJE = D.rodadas[D.rodadas.length - 1];
const ONTEM = D.rodadas[D.rodadas.length - 2];
const PRIO = Object.values(D.regioes).flat();
const NOMES = { ...D.produtos, consenso: "Consenso (média das médias)", persistencia: "Persistência (chuva de ontem)", chuva_zero: "Chuva zero" };

const somaDias = (s, k) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
const difDias = (a, b) => Math.round((new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 864e5);
const nomeRodada = r => (r === HOJE ? "hoje" : difDias(HOJE, r) === 1 ? "ontem" : dataBr(r));
const diaMes = s => dataBr(s).slice(0, 5);

/** rodada de um produto disponível até a data `ate`: a do dia ou, se ainda não saiu (EC45 antes das ~10h), a mais recente (D008) */
function rodadaDe(prod, ate) {
  const rs = Object.keys(D.previsao[prod] || {}).filter(r => r <= ate).sort();
  return rs.length ? rs[rs.length - 1] : null;
}
/** chuva prevista (mm) pela rodada `rod` para o dia-alvo `alvo`: d_k da rodada D = MERGE de D+k+1 (F007) */
function prevDia(prod, rod, bacia, alvo) {
  const v = D.previsao[prod]?.[rod]?.mm[bacia]?.[difDias(alvo, rod) - 1];
  return v == null ? null : v;
}
/** acumulado (mm) nos dias-alvo HOJE+a … HOJE+b; null se faltar algum dia */
function prevJanela(prod, rod, bacia, [a, b]) {
  let s = 0;
  for (let i = a; i <= b; i++) { const v = prevDia(prod, rod, bacia, somaDias(HOJE, i)); if (v == null) return null; s += v; }
  return s;
}
const rotJanela = ([a, b]) => `D+${a} a D+${b} (${diaMes(somaDias(HOJE, a))} a ${diaMes(somaDias(HOJE, b))})`;
const marcarAbas = (id, v) => document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
function aoClicarAba(id, f) { document.getElementById(id).addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) f(b.dataset.v); }); }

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


  const HOR = ["D+1", "D+1 a D+3", "D+1 a D+5", "D+6 a D+10", "D+11 a D+15"], JAN5 = ["D+1 a D+5", "D+6 a D+10", "D+11 a D+15"];
  const SEMANAS = ["D+15 a D+21", "D+22 a D+28", "D+29 a D+34", "D+35 a D+42"];
  const est = { dias: 30, regiao: "", destaque: "AIFS", placar: "D+1" };
  const nomeCurto = p => NOMES[p].replace(" (média das médias)", "");
  const ehModelo = p => D.produtos[p] || p === "consenso";
  let AMS = {};  // amostras do período atual, por janela (para os tooltips)

  function topo() {
    document.getElementById("meta").innerHTML = `<span>Previsões: Tempo OK, rodada 00Z</span><span>Verdade: MERGE (CPTEC/INPE)</span>` +
      `<span>MERGE até ${dataBr(ULT_OBS)} (preliminar desde ${dataBr(A.obs_preliminar_desde)})</span><span class="atualizado">Gerado em ${dataHoraBr(D.gerado)}</span>`;
    document.getElementById("abas-per").innerHTML = PERIODOS.map(([d, t]) => `<button type="button" data-v="${d}">${t}</button>`).join("");
    aoClicarAba("abas-per", v => { est.dias = +v; tudo(); });
    aoClicarAba("abas-pla", v => { est.placar = v; tabelaPlacar(indicesBacias(est.regiao)); });
    const sb = document.getElementById("sel-bac");
    sb.innerHTML = `<option value="">As 18 acompanhadas</option>` + Object.keys(D.regioes).map(r => `<option>${r}</option>`).join("");
    sb.onchange = () => { est.regiao = sb.value; tudo(); evolucao(); };
  }

  const ic = (a, b, c = 1) => (a == null ? "" : ` <span class="ic">${n(a, c)}–${n(b, c)}</span>`);

  function horizontes(res) {
    let h = `<thead><tr><th>Horizonte</th><th>Menor erro</th><th class="n">Erro (mm)</th><th>2º lugar</th><th class="n">Erro (mm)</th><th class="n">Diferença (mm)</th><th>Leitura</th></tr></thead><tbody>`;
    for (const x of HOR) {
      const l = Object.entries(res[x]).filter(([p]) => ehModelo(p)).sort((a, b) => a[1].eam - b[1].eam);
      if (l.length < 2) { h += `<tr><td>${x}</td><td colspan="6">sem amostra</td></tr>`; continue; }
      const [[p1, r1], [p2, r2]] = l, semIc = r2.dif5 == null, real = !r2.empata;
      h += `<tr><td>${x}</td><td class="melhor">${NOMES[p1]}</td><td class="n">${n(r1.eam, 1)}</td><td>${NOMES[p2]}</td><td class="n">${n(r2.eam, 1)}</td>` +
        `<td class="n">${n(r2.dif, 2)}${semIc ? "" : ` <span class="ic">${n(r2.dif5, 2)} a ${n(r2.dif95, 2)}</span>`}</td>` +
        `<td><span class="selo ${semIc || !real ? "empate" : "usar"}">${semIc ? "amostra pequena" : real ? "melhor de fato" : "empate"}</span></td></tr>`;
    }
    document.getElementById("tab-hor").innerHTML = h + "</tbody>";
    const prods = Object.keys(res[JAN5[0]]).sort((a, b) => res[JAN5[0]][a].eam - res[JAN5[0]][b].eam);
    let j = `<thead><tr><th>Modelo</th>${JAN5.map(x => `<th class="n">${x}</th><th class="n">Viés</th>`).join("")}</tr></thead><tbody>`;
    for (const p of prods) j += `<tr${ehModelo(p) ? "" : ' class="ref"'}><td>${NOMES[p]}</td>` + JAN5.map(x => {
      const r = res[x][p];
      return r ? `<td class="n${r.melhor ? " melhor" : ""}">${n(r.eam, 1)}${ic(r.ic5, r.ic95)}</td><td class="n${p === "chuva_zero" ? "" : " dica-alvo"}" data-p="${p}" data-j="${x}">${sn(r.vies, 1)}</td>`
        : `<td class="n">—</td><td class="n">—</td>`;
    }).join("") + `</tr>`;
    const tab = document.getElementById("tab-jan"); tab.innerHTML = j + "</tbody>";
    tab.querySelectorAll("td.dica-alvo").forEach(td => dicaEm(td, () => {
      const l = viesPorBacia(AMS[td.dataset.j], td.dataset.p), tot = res[td.dataset.j][td.dataset.p].vies;
      return `<b>${nomeCurto(td.dataset.p)}</b>, ${td.dataset.j}: viés por bacia (mm)<br>` +
        l.map(([id, v]) => { const oposto = Math.sign(v) !== Math.sign(tot) && Math.abs(v) >= 0.5; return `${oposto ? "<b>" : ""}${BAC[id].nome}: ${sn(v, 1)}${oposto ? " ◂" : ""}${oposto ? "</b>" : ""}`; }).join("<br>") +
        `<br><span style="opacity:.75">◂ sinal oposto ao viés médio (${sn(tot, 1)})</span>`;
    }));
  }

  function longo() {
    const bi = indicesBacias(est.regiao), ams = Object.fromEntries(SEMANAS.map(s => [s, amostra(s, est.dias, bi, true)]));
    const res = Object.fromEntries(SEMANAS.map(s => [s, resumo(ams[s])]));
    const prods = [...D.longo_prazo, "climatologia", "persistencia", "chuva_zero"];
    const nomes = { ...NOMES, climatologia: "Chuva normal (climatologia)" };
    let h = `<thead><tr><th>Modelo</th>${SEMANAS.map(s => `<th class="n">${s}</th><th class="n">Ganho</th>`).join("")}</tr></thead><tbody>`;
    for (const p of prods) h += `<tr${D.produtos[p] ? "" : ' class="ref"'}><td>${nomes[p]}</td>` + SEMANAS.map(s => {
      const r = res[s][p], c = res[s].climatologia;
      if (!r) return `<td class="n">—</td><td class="n">—</td>`;
      const g = c && p !== "climatologia" ? 1 - r.eam / c.eam : null;
      return `<td class="n" title="viés ${sn(r.vies, 1)} mm · n = ${n(r.n)}">${n(r.eam, 1)}${ic(r.ic5, r.ic95)}</td><td class="n${g > 0 ? " melhor" : ""}">${g == null ? "" : sn(g * 100, 0) + "%"}</td>`;
    }).join("") + `</tr>`;
    document.getElementById("tab-lon").innerHTML = h + "</tbody>";
    let t = `<thead><tr><th>Modelo</th>${SEMANAS.map(s => `<th class="n">${s}</th>`).join("")}</tr></thead><tbody>`;
    for (const p of D.longo_prazo) t += `<tr><td>${NOMES[p]}</td>` + SEMANAS.map(s => {
      const a = ams[s].produtos.includes(p) ? acertoSinal(ams[s], p) : null;
      return a ? `<td class="n${a.pct > 0.5 ? " melhor" : ""}" title="${n(a.n)} casos">${n(a.pct * 100, 0)}%</td>` : `<td class="n">—</td>`;
    }).join("") + `</tr>`;
    document.getElementById("tab-sinal").innerHTML = t + "</tbody>";
  }

  function tabelaPlacar(bi) {
    marcarAbas("abas-pla", est.placar);
    const nd = Math.min(30, Math.max(7, est.dias)), pl = placar(est.placar, nd, bi);
    document.getElementById("tt-pla").textContent = `Últimos ${pl.dias.length} dias com MERGE · ${est.placar} · ${est.regiao || "18 bacias"}`;
    const mods = pl.am.produtos.filter(ehModelo);
    if (!mods.length) { document.getElementById("tab-pla").innerHTML = "<tbody><tr><td>Sem modelos com previsão em todo o período.</td></tr></tbody>"; return; }
    const top = Object.fromEntries(pl.dias.map(d => [d, mods.reduce((a, b) => (pl.err[a][d] <= pl.err[b][d] ? a : b))]));
    let h = `<thead><tr><th>Modelo</th>${pl.dias.map(d => `<th class="pl">${diaMes(d)}${d >= A.obs_preliminar_desde ? "*" : ""}</th>`).join("")}<th class="pl">1º lugar</th></tr></thead><tbody>`;
    h += `<tr class="ref"><td>Chuva (mm)</td>${pl.dias.map(d => `<td class="pl">${n(pl.obs[d], 1)}</td>`).join("")}<td></td></tr>`;
    const vit = Object.fromEntries(mods.map(p => [p, pl.dias.filter(d => top[d] === p).length]));
    for (const p of mods.sort((a, b) => vit[b] - vit[a])) h += `<tr><td>${nomeCurto(p)}</td>${pl.dias.map(d => `<td class="pl${top[d] === p ? " top" : ""}" title="${nomeCurto(p)}, até ${dataBr(d)}: erro ${n(pl.err[p][d], 1)} mm">${n(pl.err[p][d], 1)}</td>`).join("")}<td class="pl">${vit[p]}</td></tr>`;
    document.getElementById("tab-pla").innerHTML = h + "</tbody>";
  }

  function evolucao() {
    const bi = indicesBacias(est.regiao), JAN = 30;
    const graf = [["g-evo-1", "D+1"], ["g-evo-5", "D+1 a D+5"], ["g-evo-14", "D+6 a D+14"]].map(([id, j]) => [id, j, errosPorRodada(j, bi)]);
    const prods = Object.keys(D.produtos).filter(p => graf.some(([, , e]) => e[p]));
    if (!prods.includes(est.destaque)) est.destaque = prods[0];
    const ab = document.getElementById("abas-evo");
    ab.innerHTML = prods.map(p => `<button type="button" data-v="${p}">${nomeCurto(p)}</button>`).join("");
    ab.onclick = ev => { const b = ev.target.closest("button"); if (b) { est.destaque = b.dataset.v; evolucao(); } };
    marcarAbas("abas-evo", est.destaque);
    const datas = A.rodadas.filter(r => r <= ULT_OBS);
    for (const [id, , err] of graf) {
      const ser = Object.fromEntries(prods.filter(p => err[p]).map(p => [p, datas.map((_, i) => {
        if (i < JAN - 1) return null;
        const w = datas.slice(i - JAN + 1, i + 1).map(d => err[p][d]).filter(x => x != null);
        return w.length >= JAN * 0.8 ? w.reduce((a, b) => a + b, 0) / w.length : null;
      })]));
      const svg = document.getElementById(id), w = 1040, h = 220, mg = { l: 44, r: 150, t: 10, b: 24 };
      svg.replaceChildren();
      const vals = Object.values(ser).flat().filter(v => v != null); if (!vals.length) continue;
      const e = eixo(0, Math.max(...vals), 4);
      const x = i => mg.l + i * (w - mg.l - mg.r) / (datas.length - 1), y = v => mg.t + (h - mg.t - mg.b) * (1 - v / e.b);
      e.t.forEach(t => { S(svg, "line", { x1: mg.l, x2: w - mg.r, y1: y(t), y2: y(t), stroke: "var(--rule)" }); S(svg, "text", { x: mg.l - 6, y: y(t) + 3, "text-anchor": "end" }, n(t)); });
      datas.forEach((d, i) => { if (d.slice(8) === "01") S(svg, "text", { x: x(i), y: h - 6, "text-anchor": "middle" }, rot(d.slice(0, 7))); });
      const rotulos = [], ordem = [...Object.keys(ser).filter(q => q !== est.destaque), ...(ser[est.destaque] ? [est.destaque] : [])];
      for (const p of ordem) {
        const dest = p === est.destaque, ult = ser[p].length - 1;
        // quebra a linha onde falta dado (modelo que começa no meio do ano)
        let trecho = [];
        const fecha = () => { if (trecho.length > 1) S(svg, "polyline", { points: trecho.join(" "), fill: "none", stroke: dest ? "var(--accent)" : "var(--bar-pers)", "stroke-width": dest ? 2.2 : 1.1 }); trecho = []; };
        ser[p].forEach((v, i) => { if (v == null) fecha(); else trecho.push(`${x(i)},${y(v)}`); }); fecha();
        if (ser[p][ult] != null) rotulos.push({ el: S(svg, "text", { x: x(ult) + 6, y: y(ser[p][ult]) + 3, class: dest ? "forte" : null }, dest ? `${nomeCurto(p)} ${n(ser[p][ult], 1)}` : nomeCurto(p)), x: x(ult) + 6, y: y(ser[p][ult]) + 3, dest });
      }
      rotulos.sort((a, b) => b.dest - a.dest); empilharRotulos(rotulos, 140, 11);
      datas.forEach((d, i) => dicaEm(S(svg, "rect", { x: x(i) - 2, y: mg.t, width: 4, height: h - mg.t - mg.b, fill: "transparent" }),
        () => `<b>${dataBr(d)}</b> · média de 30 rodadas<br>` + Object.keys(ser).map(p => [p, ser[p][i]]).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1])
          .map(([p, v]) => `${p === est.destaque ? "<b>" : ""}${nomeCurto(p)}: ${n(v, 1)} mm${p === est.destaque ? "</b>" : ""}`).join("<br>")));
    }
  }

  function porBacia() {
    const rb = D.ranking.A_ano_completo.bacia.filter(x => x.bloco === "D+1–D+5" && D.produtos[x.produto]);
    let h = `<thead><tr><th>Bacia</th><th>1º lugar</th><th class="n">Erro (mm)</th><th>2º lugar</th><th class="n">Erro (mm)</th><th>Separado</th><th class="n">Chuva média (mm)</th></tr></thead><tbody>`;
    for (const [reg, ids] of Object.entries(D.regioes)) {
      h += `<tr><td class="regiao" colspan="7">${reg}</td></tr>`;
      for (const id of ids) {
        const l = rb.filter(x => x.basin_id === id).sort((p, q) => p.eam_mm - q.eam_mm); if (l.length < 2) continue;
        h += `<tr><td>${BAC[id].nome}</td><td class="melhor">${D.produtos[l[0].produto]}</td><td class="n">${n(l[0].eam_mm, 1)}</td><td>${D.produtos[l[1].produto]}</td>` +
          `<td class="n">${n(l[1].eam_mm, 1)}</td><td>${l[0].eam_ic95 < l[1].eam_ic5 ? "sim" : "não"}</td><td class="n">${n(l[0].obs_media_mm, 1)}</td></tr>`;
      }
    }
    document.getElementById("tab-bacia").innerHTML = h + "</tbody>";
  }

  function representatividade() {
    const se = D.representatividade_total.pct_ena_sin, sa = D.representatividade_total.pct_earmax_sin;
    document.getElementById("txt-rep").innerHTML = `As ${PRIO.length} bacias acompanhadas correspondem a <b>${n(se, 1)}% da ENA</b> e a <b>${n(sa, 1)}% da energia armazenável máxima</b> do SIN. ` +
      `A ENA mede a energia que chega agora; o EARmax, o quanto dela pode virar estoque: Paraná e rios da Amazônia têm muita ENA e quase nenhum reservatório; ` +
      `Paranaíba, Grande, São Francisco e Tocantins são as caixas-d’água do sistema.`;
    let h = `<thead><tr><th>Bacia (ONS)</th><th>Acompanhada como</th><th class="n">% da ENA do SIN</th><th class="n">% do EARmax do SIN</th></tr></thead><tbody>`;
    for (const x of D.representatividade.filter(x => x.selecionada || x.pct_ena_sin >= 1 || x.pct_earmax_sin >= 1))
      h += `<tr${x.selecionada ? "" : ' class="ref"'}><td class="dica-alvo" data-b="${x.nom_bacia}">${x.nom_bacia}</td><td>${x.bacias_tok ?? "fora da lista"}</td><td class="n">${n(x.pct_ena_sin, 1)}</td><td class="n">${n(x.pct_earmax_sin, 1)}</td></tr>`;
    h += `<tr class="destaque"><td>Total acompanhado</td><td></td><td class="n">${n(se, 1)}</td><td class="n">${n(sa, 1)}</td></tr>`;
    const tab = document.getElementById("tab-rep"); tab.innerHTML = h + "</tbody>";
    const lista = l => (l?.length ? l.map(([u, v]) => `${u}: ${n(v, 1)}%`).join("<br>") : "nenhuma");
    tab.querySelectorAll("td.dica-alvo").forEach(td => { const u = D.usinas[td.dataset.b] ?? {};
      dicaEm(td, `<b>${td.dataset.b}</b> · principais usinas (% do SIN)<br><b>ENA</b><br>${lista(u.ena)}<br><b>EARmax</b><br>${lista(u.earmax)}`); });
  }

  function tudo() {
    marcarAbas("abas-per", String(est.dias));
    const bi = indicesBacias(est.regiao), res = {};
    AMS = {};
    for (const j of [...new Set([...HOR, ...JAN5])]) { AMS[j] = amostra(j, est.dias, bi); res[j] = resumo(AMS[j]); }
    const a = AMS[HOR[0]], fora = Object.keys(A.prev[HOR[0]]).filter(p => !a.modelos.includes(p));
    document.getElementById("sub-am").innerHTML = `<b>${PERIODOS.find(p => p[0] === est.dias)[1]}</b>: previsões cujo horizonte terminou entre ${dataBr(a.ini)} e ${dataBr(ULT_OBS)} ` +
      `(em D+1: ${a.rodadas.length} rodadas; ${est.regiao || "18 bacias"}). ` + (fora.length ? `Fora por não ter previsão em todo o período: ${fora.map(nomeCurto).join(", ")}. ` : "") +
      (a.rodadas.length < 10 ? `<span class="alerta">Amostra pequena: diferenças entre modelos são em boa parte acaso.</span>` : "");
    horizontes(res); longo(); tabelaPlacar(bi);
  }
  topo(); tudo(); evolucao(); porBacia(); representatividade();

  return { pegar: nm => eval(nm) };
};
/* só as contas (sem página), para o topo e o widget da Mesa */
window.CHU_MOTOR = function () {
/* Padrão visual Quant Energia · v1.1 · 2026-10 · graficos.js
   Funções pequenas para gráficos em SVG e textos em pt-BR, sem biblioteca. Regras de uso em GUIA.md.
   Carregar antes do script da página: <script src="../padrao/graficos.js"></script>
   A página precisa de <div class="dica" id="dica" hidden></div> para os tooltips (dicaEm). */

const NS_SVG = "http://www.w3.org/2000/svg";
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// ---------- textos ----------
/** "2026-10" → "out/26" */
const rot = p => `${MES[+p.slice(5, 7) - 1]}/${p.slice(2, 4)}`;
/** "2026-10" → "outubro de 2026" */
const rotLongo = p => `${MESL[+p.slice(5, 7) - 1]} de ${p.slice(0, 4)}`;
/** "2026-10-09…" → "09/10/26" */
const dataBr = s => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(2, 4)}`;
/** "2026-10-09T22:55:36" → "09/10/26 22:55" */
const dataHoraBr = s => dataBr(s) + (s.length > 10 ? " " + s.slice(11, 16) : "");
/** número pt-BR com c casas; vazio ou inválido → "—" */
const n = (v, c = 0) => (v == null || !isFinite(v) ? "—" : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }));
/** número com sinal (+3, −0,05, 0) */
const sn = (v, c = 0) => (v == null || !isFinite(v) ? "—" : (v > 1e-7 ? "+" : v < -1e-7 ? "−" : "") + n(Math.abs(v), c));
/** fração → "72%" */
const pct = v => (v == null || !isFinite(v) ? "—" : n(v * 100) + "%");

// ---------- SVG ----------
/** cria um elemento SVG dentro de `pai`; atributos vazios (null/undefined) são ignorados */
function S(pai, tag, at = {}, txt) {
  const e = document.createElementNS(NS_SVG, tag);
  for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]);
  if (txt != null) e.textContent = txt;
  pai.appendChild(e);
  return e;
}

/** tooltip que segue o ponteiro; `txt` pode ser HTML ou função(evento) → HTML.
 *  Fica à direita e abaixo do ponteiro; perto da borda direita ou de baixo da tela, troca de lado (v1.1). */
function dicaEm(el, txt) {
  const dica = document.getElementById("chu-dica");
  el.addEventListener("pointermove", e => {
    dica.innerHTML = typeof txt === "function" ? txt(e) : txt;
    dica.hidden = false;
    dica.style.transform = "none";
    const w = dica.offsetWidth, h = dica.offsetHeight;
    const x = e.clientX + 12 + w > innerWidth - 8 ? e.clientX - 12 - w : e.clientX + 12;
    const y = e.clientY + 12 + h > innerHeight - 8 ? e.clientY - 12 - h : e.clientY + 12;
    dica.style.left = Math.max(8, x) + "px";
    dica.style.top = Math.max(8, y) + "px";
  });
  el.addEventListener("pointerleave", () => { dica.hidden = true; });
}

// ---------- eixos ----------
/** marcas a cada `k` entre lo e hi (ex.: marcas(0, 520, 100) → 0, 100, …, 500) */
const marcas = (lo, hi, k) => { const s = []; for (let t = Math.ceil(lo / k) * k; t <= hi + 1e-9; t += k) s.push(+t.toFixed(6)); return s; };
/** passo "redondo" (1, 2 ou 5 × 10^n) para ter cerca de `alvo` marcas entre lo e hi */
const passo = (lo, hi, alvo = 5) => { const r = (hi - lo) / alvo || 1, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; };
/** eixo com limites arredondados: { a, b, t } (início, fim, marcas). `justo` arredonda a 1/4 do passo */
function eixo(lo, hi, alvo = 5, justo = false) {
  if (hi - lo < 1e-9) hi = lo + 1;
  const s = passo(lo, hi, alvo), f = justo ? s / 4 : s;
  const a = Math.floor(lo / f) * f, b = Math.ceil(hi / f) * f, t = [];
  for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) t.push(+v.toFixed(6));
  return { a, b, t };
}
/** meses que levam rótulo num eixo de tempo estreito: só jan e jul */
const rotuloDeMes = p => /-(01|07)$/.test(p);

// ---------- rótulos e cores ----------
/** afasta para cima rótulos de texto que se encostam (lista de { el, x, y }, na ordem de prioridade) */
function empilharRotulos(rotulos, largura = 46, altura = 12) {
  const postos = [];
  rotulos.forEach(r => {
    let y = r.y;
    while (postos.some(q => Math.abs(q.x - r.x) < largura && Math.abs(q.y - y) < altura)) y -= altura;
    r.el.setAttribute("y", y);
    postos.push({ x: r.x, y });
  });
}
/** fundo divergente para erros: azul acima de zero, vermelho abaixo, mais forte quanto maior |e| / escala */
const fundoErro = (e, escala) => {
  const f = Math.round(Math.min(1, Math.abs(e) / escala) * 70);
  return `color-mix(in srgb, ${e >= 0 ? "var(--accent)" : "var(--v1)"} ${f}%, var(--vazio))`;
};

/* Funções comuns às páginas de chuva (index.html: morning call; modelos.html: assertividade).
   Carregar depois de ../padrao/graficos.js e dados.js. */
const D = DADOS;
const BAC = Object.fromEntries(D.bacias.map(b => [b.id, b]));
const HOJE = D.rodadas[D.rodadas.length - 1];
const ONTEM = D.rodadas[D.rodadas.length - 2];
const PRIO = Object.values(D.regioes).flat();
const NOMES = { ...D.produtos, consenso: "Consenso (média das médias)", persistencia: "Persistência (chuva de ontem)", chuva_zero: "Chuva zero" };

const somaDias = (s, k) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
const difDias = (a, b) => Math.round((new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 864e5);
const nomeRodada = r => (r === HOJE ? "hoje" : difDias(HOJE, r) === 1 ? "ontem" : dataBr(r));
const diaMes = s => dataBr(s).slice(0, 5);

/** rodada de um produto disponível até a data `ate`: a do dia ou, se ainda não saiu (EC45 antes das ~10h), a mais recente (D008) */
function rodadaDe(prod, ate) {
  const rs = Object.keys(D.previsao[prod] || {}).filter(r => r <= ate).sort();
  return rs.length ? rs[rs.length - 1] : null;
}
/** chuva prevista (mm) pela rodada `rod` para o dia-alvo `alvo`: d_k da rodada D = MERGE de D+k+1 (F007) */
function prevDia(prod, rod, bacia, alvo) {
  const v = D.previsao[prod]?.[rod]?.mm[bacia]?.[difDias(alvo, rod) - 1];
  return v == null ? null : v;
}
/** acumulado (mm) nos dias-alvo HOJE+a … HOJE+b; null se faltar algum dia */
function prevJanela(prod, rod, bacia, [a, b]) {
  let s = 0;
  for (let i = a; i <= b; i++) { const v = prevDia(prod, rod, bacia, somaDias(HOJE, i)); if (v == null) return null; s += v; }
  return s;
}
const rotJanela = ([a, b]) => `D+${a} a D+${b} (${diaMes(somaDias(HOJE, a))} a ${diaMes(somaDias(HOJE, b))})`;
const marcarAbas = (id, v) => document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
function aoClicarAba(id, f) { document.getElementById(id).addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) f(b.dataset.v); }); }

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

  return { pegar: nm => eval(nm) };
};